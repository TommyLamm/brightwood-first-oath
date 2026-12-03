import type { ItemDef, QuestView } from '../contracts/definitions.js';
import type { CommandDraft } from '../contracts/commands.js';
import type { SaveData } from '../contracts/types.js';
import type { SaveUpgradeRequired, UiSnapshot } from '../contracts/ports.js';
import { portalBlockMessage } from '../app/interaction-target.js';
import { findOpenQuestRoute } from '../app/quest-route.js';
import { directLadderRoutes } from '../domain/movement/index.js';
import { SAVE_FORMAT_VERSION } from '../persistence/validate.js';
import { resolveNpcMapTarget } from './npc-map-target.js';

export type WorldQuestGroupId = 'leaf' | 'frost' | 'sand' | 'ruins' | 'sidequests';

export type WorldQuestGroupDefinition = {
  id: WorldQuestGroupId;
  label: string;
  questIds: readonly string[];
  kind: 'mainline' | 'sidequest';
  completionQuestId?: string;
  nextMapId?: string;
  nextNpcId?: string;
};

const range = (first: number, last: number): string[] =>
  Array.from({ length: last - first + 1 }, (_, index) => 'q' + String(first + index).padStart(2, '0'));

export const WORLD_QUEST_GROUPS: readonly WorldQuestGroupDefinition[] = [
  { id: 'leaf', label: '木葉世界主線', questIds: range(1, 8), kind: 'mainline', completionQuestId: 'q08', nextMapId: 'frost-shore', nextNpcId: 'frost-guide' },
  { id: 'frost', label: '霜雪群島主線', questIds: range(9, 11), kind: 'mainline', completionQuestId: 'q11', nextMapId: 'sand-glass-shore', nextNpcId: 'sands-guide' },
  { id: 'sand', label: '黃金沙海主線', questIds: range(12, 14), kind: 'mainline', completionQuestId: 'q14', nextMapId: 'ruins-tide-camp', nextNpcId: 'ruins-archivist' },
  { id: 'ruins', label: '遠古遺跡主線', questIds: range(15, 19), kind: 'mainline', completionQuestId: 'q19' },
  { id: 'sidequests', label: '四區支線', questIds: ['q20', 'q21', 'q22'], kind: 'sidequest' },
];

const mainlineQuestIds = WORLD_QUEST_GROUPS.filter(({ kind }) => kind === 'mainline').flatMap(({ questIds }) => questIds);
const exitLabels: Readonly<Record<string, string>> = {
  east: '東側出口', west: '西側出口', north: '北側出口', south: '南方航路',
};
const frostSandExitNote = '琥珀砂岸出口在霜松隘道入口的左邊。';

export function guardianVictoryGuide(status: QuestView['status'] | undefined, hasCore: boolean, firstTripToFrost = false): string {
  if (status === 'claimed') {
    return firstTripToFrost
      ? '返城後沿東路回祭壇。守衛會重生，可避開交戰，從東側航路前往雪痕海岸找雪芽。'
      : '第一章已完成。祭壇仍可再次挑戰。';
  }
  const loot = hasCore ? '守衛核心已收入背包。' : '守衛核心仍待取得。';
  const route = '先返回木葉鎮，再沿東路前往赤岩山徑';
  if (status === 'active' || status === 'ready') {
    return loot + (hasCore ? '請' : '請再次挑戰並拾取核心。取得後請') + route + '，向礦道守望者交付核心並領獎。';
  }
  if (status === 'available') return loot + '請' + route + '，向礦道守望者接取委託，再重返祭壇完成挑戰。';
  return loot + '請' + route + '，向礦道守望者確認前置任務。';
}

export function sunwellVictoryGuide(quest: QuestView | undefined, items: Readonly<Record<string, ItemDef>>): string {
  const retry = '祭壇仍可再次挑戰。';
  if (quest?.status === 'claimed') return '日井誓約已完成。' + retry;

  const route = '請先返回日井盆地，再沿西路回琥珀砂岸找琉砂';
  if (quest?.status === 'ready') {
    const weapon = quest.reward.items.map(({ itemId }) => items[itemId]).find((item) => item?.kind === 'weapon');
    return route + '領取' + (weapon?.name ?? '武器') + '與金幣。' + retry;
  }
  if (quest?.status === 'available') return route + '接取委託，再回祭壇挑戰。';
  return route + '確認日井誓約的進度。' + retry;
}

export function frostVictoryGuide(
  status: QuestView['status'] | undefined, { catalog, saveData }: Pick<UiSnapshot, 'catalog' | 'saveData'>,
): string {
  if (status === 'claimed') {
    const exit = catalog.world.maps['frost-shore']?.portals.find(({ id }) => id === 'frost-shore:east');
    const condition = saveData && exit ? portalBlockMessage(saveData, exit, catalog) : null;
    return '冰潮的誓約已完成。返回雪痕海岸後，' + (condition
      ? '東側出口通往琥珀砂岸。' + condition
      : '可走東側出口前往琥珀砂岸。') + frostSandExitNote;
  }
  const route = '返回雪痕海岸找雪芽';
  if (status === 'available') return route + '接取「冰潮的誓約」，再回洞窟挑戰。';
  if (status === 'ready') return route + '領取「冰潮的誓約」獎勵。';
  return route + '確認「冰潮的誓約」進度。';
}

export function bellKeeperVictoryGuide(status: QuestView['status'] | undefined): string {
  if (status === 'claimed') return '「讓誓鐘歇息」已完成。可以返回潮痕營站，或再次挑戰司鐘者。';
  if (status === 'available') return '返回潮痕營站後，沿東路到回聲長廊找行舟接取「讓誓鐘歇息」，再回內殿挑戰。';
  if (status === 'ready') return '返回潮痕營站找芷衡領取「讓誓鐘歇息」獎勵。';
  return '返回潮痕營站找芷衡確認「讓誓鐘歇息」進度。';
}

export function dialogueQuestsForNpc({ catalog, questViews }: Pick<UiSnapshot, 'catalog' | 'questViews'>, npcId: string): QuestView[] {
  return questViews.filter((quest) => {
    const definition = catalog.world.quests[quest.questId];
    if (!definition) return false;
    return quest.status === 'ready' ? definition.turnInNpcId === npcId
      : (quest.status === 'available' || quest.status === 'active') && definition.giverNpcId === npcId;
  }).sort((left, right) => Number(right.status === 'ready') - Number(left.status === 'ready'));
}

export function nextMainlineDialogueGuide(
  { catalog, saveData, questViews }: Pick<UiSnapshot, 'catalog' | 'saveData' | 'questViews'>, npcId: string,
): { questId: string; title: string; text: string; atGiver: boolean } | undefined {
  if (!saveData) return;
  const nextIndex = mainlineQuestIds.findIndex((id) => saveData.quests[id]?.status !== 'claimed');
  if (nextIndex < 1) return;
  const previous = questViews.find(({ questId }) => questId === mainlineQuestIds[nextIndex - 1]);
  const next = questViews.find(({ questId }) => questId === mainlineQuestIds[nextIndex]);
  if (previous?.turnInNpcId !== npcId || next?.status !== 'available' || !next.giverNpcId) return;

  const atGiver = next.giverNpcId === npcId;
  const completedChapter = WORLD_QUEST_GROUPS.find(({ completionQuestId }) => completionQuestId === previous.questId);
  const contactId = atGiver ? completedChapter?.nextNpcId : next.giverNpcId;
  const contact = contactId && resolveNpcMapTarget(catalog.world, contactId);
  if (!contact) return;

  const guide = { questId: next.questId, title: next.title, atGiver };
  const { mapId } = saveData.location;
  if (mapId === contact.mapId) return { ...guide, text: '與' + contact.npcName + '交談。' };

  const map = catalog.world.maps[mapId];
  const route = findOpenQuestRoute(saveData, catalog.world, new Set([contact.mapId]));
  const exit = map?.portals.find(({ id }) => id === route?.steps[0]?.exitId)
    ?? map?.portals.find(({ targetMapId }) => targetMapId === contact.mapId);
  const destination = contact.mapName + '找' + contact.npcName + '。';
  if (!map || !exit) return { ...guide, text: '前往' + destination };

  const direction = exitLabels[exit.id.split(/[:-]/).at(-1) ?? ''] ?? '前往' + catalog.world.maps[exit.targetMapId]?.name + '的出口';
  const npc = map.npcs.find((placement) => placement.npcId === npcId);
  const ladder = npc && exit.y < npc.y && directLadderRoutes(map, catalog.rules.movement, [exit])
    .find((route) => route.direction === 'up')?.ladder;
  const travel = ladder && npc ? '先爬上' + (ladder.x < npc.x ? '左側' : '右側') + '梯子，再走' : '從';
  const intermediate = route?.steps.slice(0, -1)
    .map(({ toMapId }) => catalog.world.maps[toMapId]?.name).filter(Boolean) ?? [];
  const approach = intermediate.length ? '經' + intermediate.join('、') + '，再前往' : '前往';
  const condition = portalBlockMessage(saveData, exit, catalog) ?? '';
  const exitNote = exit.id === 'frost-shore:east' ? frostSandExitNote : '';
  return { ...guide, text: condition + travel + direction + approach + destination + exitNote };
}

export type WorldChapterProgress = WorldQuestGroupDefinition & {
  complete: boolean;
};

export type WorldProgressModel = {
  chapters: WorldChapterProgress[];
  completedChapterCount: number;
  worldComplete: boolean;
  unfinishedSideQuestIds: string[];
};

export function worldQuestGroupId(questId: string): WorldQuestGroupId | null {
  return WORLD_QUEST_GROUPS.find(({ questIds }) => questIds.includes(questId))?.id ?? null;
}

export function groupWorldQuests<T extends Pick<QuestView, 'questId' | 'status'>>(
  quests: readonly T[],
): Array<WorldQuestGroupDefinition & { quests: T[]; claimedCount: number }> {
  return WORLD_QUEST_GROUPS.map((group) => {
    const entries = quests.filter(({ questId }) => group.questIds.includes(questId));
    return {
      ...group,
      quests: entries,
      claimedCount: entries.filter(({ status }) => status === 'claimed').length,
    };
  }).filter(({ quests: entries }) => entries.length > 0);
}

/** Chapter completion is derived only from the corresponding claimed main quest, never a parallel flag. */
export function deriveWorldProgress(
  saveData: Pick<SaveData, 'quests'> | null,
  questIds: readonly string[] = WORLD_QUEST_GROUPS.flatMap(({ questIds: ids }) => ids),
): WorldProgressModel {
  const chapters = WORLD_QUEST_GROUPS
    .filter(({ kind }) => kind === 'mainline')
    .map((group): WorldChapterProgress => ({
      ...group,
      complete: Boolean(group.completionQuestId && saveData?.quests[group.completionQuestId]?.status === 'claimed'),
    }));
  const worldComplete = saveData?.quests.q19?.status === 'claimed';
  const sideQuests = WORLD_QUEST_GROUPS.find(({ id }) => id === 'sidequests')?.questIds ?? [];
  return {
    chapters,
    completedChapterCount: chapters.filter(({ complete }) => complete).length,
    worldComplete,
    unfinishedSideQuestIds: sideQuests.filter((questId) => questIds.includes(questId)
      && saveData?.quests[questId]?.status !== 'claimed'),
  };
}

export type SaveUpgradePrompt = {
  title: string;
  explanation: string;
  confirmLabel: string;
  temporaryLabel: string;
};

/** Player-facing copy keeps local backups, cloud upgrades and preview simulation distinct. */
export function saveUpgradePrompt(upgrade: SaveUpgradeRequired): SaveUpgradePrompt {
  const format = 'format' + upgrade.formatVersion;
  const temporaryLabel = '暫不升級，暫時遊玩（不保存）';
  if (upgrade.source === 'local') {
    return {
      title: '本機存檔升級確認',
      explanation: `目前讀取的是 ${format} 本機存檔。確認後會先備份原始存檔，再升級至 format${SAVE_FORMAT_VERSION}，保留既有角色、物品及配點，加入角色管理、共享倉庫與幸運能力（舊角色初值0，不扣AP）。確認前不會改寫原件；舊版本無法讀取升級後的資料。`,
      confirmLabel: `備份 ${format} 並升級繼續`,
      temporaryLabel,
    };
  }
  if (upgrade.source === 'cloud') {
    return {
      title: '雲端存檔升級確認',
      explanation: `目前讀取的是 ${format} 雲端存檔。確認後會升級至 format${SAVE_FORMAT_VERSION}，保留既有角色、物品及配點，加入角色管理、共享倉庫與幸運能力（舊角色初值0，不扣AP）。這項操作不建立本機備份；舊版本無法讀取升級後的資料。`,
      confirmLabel: `確認升級雲端 ${format} 並繼續`,
      temporaryLabel,
    };
  }
  return {
    title: '預覽存檔升級模擬',
    explanation: `預覽載入了模擬的 ${format} 存檔。確認只會模擬升級流程，不保存至正式帳號。`,
    confirmLabel: `模擬升級 ${format} 並繼續`,
    temporaryLabel,
  };
}

export function saveUpgradeConfirmCommand(upgrade: SaveUpgradeRequired | null | undefined): CommandDraft | null {
  return upgrade ? { type: 'confirmSaveUpgrade', payload: {} } : null;
}

export function echoSteleDialogueGuide(
  quest: QuestView | undefined,
  targetId: string,
): { text: string; canTune: boolean } | null {
  if (!quest || (quest.status !== 'active' && quest.status !== 'ready')) return null;
  const objective = quest.objectives.find((entry) => entry.type === 'inspect' && entry.targetId === targetId);
  if (!objective) return null;
  if (objective.current < objective.required) {
    return { text: '確認調律後，這塊石碑的記錄便會清晰。', canTune: true };
  }

  const remaining = quest.objectives.filter(({ current, required }) => current < required);
  const nextStele = remaining.find(({ type }) => type === 'inspect');
  if (nextStele) {
    const approach = nextStele.targetId === 'ruins-stele-east' ? '往右走到東回聲碑' : '往左走到西回聲碑';
    return { text: '這塊石碑已調律。回到長廊底層，' + approach + '下方，再爬梯上去。', canTune: false };
  }
  const puppets = remaining.find(({ type }) => type === 'kill');
  const followUp = puppets
    ? '回到長廊底層，再擊敗 ' + (puppets.required - puppets.current) + ' 隻斷弦木偶。'
    : '回到長廊底層，往左找行舟回報並領獎。';
  return { text: '兩座回聲碑都已調律。' + followUp, canTune: false };
}

export function frostRouteMarkerInspectCommand(
  interactionNpcId: string | undefined,
  questStatus: QuestView['status'] | undefined,
): CommandDraft | null {
  return interactionNpcId === 'frost-route-marker' && questStatus === 'active'
    ? { type: 'inspect', payload: { targetId: 'frost-route-marker' } }
    : null;
}
