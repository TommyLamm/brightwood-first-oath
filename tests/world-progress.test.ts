import { describe, expect, it } from 'vitest';
import type { QuestView } from '../src/contracts/definitions.js';
import type { SaveData } from '../src/contracts/types.js';
import { rulesCatalog } from '../src/content/rules/index.js';
import { worldCatalog } from '../src/content/world/index.js';
import { startNewGame } from '../src/app/gameplay.js';
import { getQuestView, getQuestViews } from '../src/domain/quests/index.js';
import {
  bellKeeperVictoryGuide,
  deriveWorldProgress,
  dialogueQuestsForNpc,
  echoSteleDialogueGuide,
  frostRouteMarkerInspectCommand,
  frostVictoryGuide,
  groupWorldQuests,
  guardianVictoryGuide,
  nextMainlineDialogueGuide,
  saveUpgradeConfirmCommand,
  saveUpgradePrompt,
  sunwellVictoryGuide,
  worldQuestGroupId,
} from '../src/ui/world-progress-model.js';

const catalog = { rules: rulesCatalog, world: worldCatalog };

function save(): SaveData {
  const result = startNewGame('旅人', catalog, () => 'world-progress-test');
  if ('error' in result) throw new Error(result.error);
  return result.gameplay.saveData;
}

function quest(questId: string, status: QuestView['status']): Pick<QuestView, 'questId' | 'status'> {
  return { questId, status };
}

describe('four-region journal progress', () => {
  it('replaces the tuning action with the next objective after each Echo Gallery stele', () => {
    const data = save();
    const west = 'ruins-stele-west';
    const east = 'ruins-stele-east';
    const guide = (targetId: string, counters: Record<string, number>) => {
      data.quests.q17 = { status: 'active', counters };
      return echoSteleDialogueGuide(getQuestView(data, 'q17', catalog), targetId);
    };

    expect(guide(west, {})).toMatchObject({ canTune: true });
    expect(guide(west, { [west]: 1 })).toMatchObject({ canTune: false, text: expect.stringContaining('往右') });
    expect(guide(east, { [east]: 1 })).toMatchObject({ canTune: false, text: expect.stringContaining('往左') });
    expect(guide(east, { [west]: 1, [east]: 1 })).toMatchObject({ canTune: false, text: expect.stringContaining('斷弦木偶') });
    expect(guide(east, { [west]: 1, [east]: 1, 'ruins-string-puppet': 2 })).toMatchObject({
      canTune: false, text: expect.stringContaining('找行舟回報'),
    });
    data.quests.q17.status = 'claimed';
    expect(echoSteleDialogueGuide(getQuestView(data, 'q17', catalog), east)).toBeNull();
  });

  it('offers the ready Sands quest before accepting another quest from the same NPC', () => {
    const data = save();
    data.player.level = 30;
    for (let i = 1; i <= 13; i++) {
      data.quests['q' + String(i).padStart(2, '0')] = { status: 'claimed', counters: {} };
    }
    data.quests.q22 = { status: 'active', counters: { 'sunwell-beetle': 2, 'sand-sunwell-basin': 1 } };
    const snapshot = { catalog, questViews: getQuestViews(data, catalog) };
    expect(dialogueQuestsForNpc(snapshot, 'sands-guide').map(({ questId, status }) => [questId, status]))
      .toEqual([['q22', 'ready'], ['q14', 'available']]);
  });

  it.each([
    ['ready', true, '交付核心並領獎'],
    ['active', false, '請再次挑戰並拾取核心'],
    ['available', false, '接取委託'],
  ] as const)('explains the actual return route after the Guardian fight for %s', (status, hasCore, nextAction) => {
    const guide = guardianVictoryGuide(status, hasCore);
    expect(guide).toContain('先返回木葉鎮，再沿東路前往赤岩山徑');
    expect(guide).toContain('礦道守望者');
    expect(guide).toContain(nextAction);
  });

  it('guides a repeat Guardian victory back toward a first visit to Frost Shore', () => {
    expect(guardianVictoryGuide('claimed', false, true)).toContain('從東側航路前往雪痕海岸找雪芽');
    expect(guardianVictoryGuide('claimed', false, false)).toBe('第一章已完成。祭壇仍可再次挑戰。');
  });

  it.each([
    ['swordsman', '日井誓刃'],
    ['archer', '日井誓弓'],
    ['mage', '日井誓杖'],
    ['rogue', '日井誓刃'],
  ] as const)('names the correct Sunwell reward for %s', (job, weapon) => {
    const data = save();
    data.player.job = job;
    data.quests.q14 = { status: 'active', counters: { 'sunwell-sentinel': 1 } };
    expect(sunwellVictoryGuide(getQuestView(data, 'q14', catalog), catalog.rules.items)).toContain(
      '先返回日井盆地，再沿西路回琥珀砂岸找琉砂領取' + weapon + '與金幣',
    );
  });

  it('recognizes a repeat Sunwell victory after the quest reward has been claimed', () => {
    const data = save();
    data.quests.q14 = { status: 'claimed', counters: { 'sunwell-sentinel': 1 } };
    const quest = getQuestView(data, 'q14', catalog);
    expect(sunwellVictoryGuide(quest, catalog.rules.items)).toBe('日井誓約已完成。祭壇仍可再次挑戰。');
  });

  it.each([
    ['available', '雪芽接取「冰潮的誓約」', '行舟接取「讓誓鐘歇息」'],
    ['ready', '雪芽領取「冰潮的誓約」', '芷衡領取「讓誓鐘歇息」'],
    ['claimed', '冰潮的誓約已完成', '讓誓鐘歇息」已完成'],
  ] as const)('gives the return instructions for %s Ice Tide and Bell Keeper quests', (status, frost, bell) => {
    const data = save();
    data.player.level = 30;
    if (status === 'claimed') data.quests.q11 = { status, counters: {} };
    expect(frostVictoryGuide(status, { catalog, saveData: data })).toContain(frost);
    expect(bellKeeperVictoryGuide(status)).toContain(bell);
  });

  it.each([29, 30])('describes the Ice Tide eastern exit for a level %i player after claiming the reward', (level) => {
    const data = save();
    data.player.level = level;
    data.quests.q11 = { status: 'claimed', counters: {} };
    const guide = frostVictoryGuide('claimed', { catalog, saveData: data });
    expect(guide).toContain('東側出口');
    expect(guide).toContain('琥珀砂岸');
    expect(guide).toContain('霜松隘道入口的左邊');
    expect(guide.includes('需要等級 30 才能通過')).toBe(level === 29);
  });

  it.each([
    [1, 'camp', 'guide', 3, '劍士的選擇', '東側出口前往木葉鎮找岩嶺教官', false],
    [4, 'town', 'mentor', 16, '穿越赤岩', '經嫩芽林道、菌傘深林，再前往赤岩山徑找礦道守望者', false],
    [11, 'frost-shore', 'frost-guide', 30, '琥珀甲片的路標', '東側出口前往琥珀砂岸找琉砂', false],
    [11, 'frost-shore', 'frost-guide', 29, '琥珀甲片的路標', '需要等級 30 才能通過', false],
    [14, 'sand-glass-shore', 'sands-guide', 30, '南方的錯拍', '先爬上左側梯子，再走南方航路前往潮痕營站找芷衡', true],
  ] as const)('gives the next mainline handoff after quest %i', (claimed, mapId, npcId, level, title, route, atGiver) => {
    const data = save();
    data.player.level = level;
    data.location = { mapId, spawnId: 'left' };
    for (let i = 1; i <= claimed; i++) {
      data.quests['q' + String(i).padStart(2, '0')] = { status: 'claimed', counters: {} };
    }
    const view = { catalog, saveData: data, questViews: getQuestViews(data, catalog) };
    const guide = nextMainlineDialogueGuide(view, npcId);
    expect(guide?.title).toBe(title);
    expect(guide?.text).toContain(route);
    expect(guide?.atGiver).toBe(atGiver);
  });

  it('keeps the existing world ending after the final mainline reward', () => {
    const data = save();
    data.location = { mapId: 'town', spawnId: 'left' };
    for (let i = 1; i <= 19; i++) {
      data.quests['q' + String(i).padStart(2, '0')] = { status: 'claimed', counters: {} };
    }
    expect(nextMainlineDialogueGuide({ catalog, saveData: data, questViews: getQuestViews(data, catalog) }, 'mentor')).toBeUndefined();
    expect(deriveWorldProgress(data).worldComplete).toBe(true);
  });

  it('derives each chapter only from its final claimed main quest', () => {
    const data = save();
    data.flags.chapterComplete = true;
    data.quests.q08 = { status: 'active', counters: {} };
    data.quests.q11 = { status: 'active', counters: {} };
    data.quests.q14 = { status: 'active', counters: {} };
    data.quests.q19 = { status: 'active', counters: {} };

    expect(deriveWorldProgress(data).chapters.map(({ complete }) => complete)).toEqual([false, false, false, false]);
    expect(deriveWorldProgress(data).worldComplete).toBe(false);

    data.quests.q08.status = 'claimed';
    data.quests.q11.status = 'claimed';
    data.quests.q14.status = 'claimed';
    data.quests.q19.status = 'claimed';
    expect(deriveWorldProgress(data).chapters.map(({ complete }) => complete)).toEqual([true, true, true, true]);
    expect(deriveWorldProgress(data).completedChapterCount).toBe(4);
  });

  it('recognizes q19 as the ending while leaving outstanding side quests available for review', () => {
    const data = save();
    data.visitedMaps = ['camp', 'town'];
    for (const questId of ['q08', 'q11', 'q14', 'q19']) data.quests[questId] = { status: 'claimed', counters: {} };
    data.quests.q20 = { status: 'active', counters: {} };

    const progress = deriveWorldProgress(data, Object.keys(worldCatalog.quests));
    expect(progress.worldComplete).toBe(true);
    expect(progress.unfinishedSideQuestIds).toEqual(['q20', 'q21', 'q22']);
    expect(progress.completedChapterCount).toBe(4);
  });

  it('keeps the four area mainlines and three optional quests in separate journal groups', () => {
    const entries = [
      ...Array.from({ length: 19 }, (_, index) => quest('q' + String(index + 1).padStart(2, '0'), 'locked')),
      quest('q20', 'available'), quest('q21', 'active'), quest('q22', 'ready'),
    ];
    expect(entries.map(({ questId }) => [questId, worldQuestGroupId(questId)])).toEqual([
      ...Array.from({ length: 8 }, (_, index) => ['q' + String(index + 1).padStart(2, '0'), 'leaf']),
      ...Array.from({ length: 3 }, (_, index) => ['q' + String(index + 9).padStart(2, '0'), 'frost']),
      ...Array.from({ length: 3 }, (_, index) => ['q' + String(index + 12).padStart(2, '0'), 'sand']),
      ...Array.from({ length: 5 }, (_, index) => ['q' + String(index + 15).padStart(2, '0'), 'ruins']),
      ['q20', 'sidequests'], ['q21', 'sidequests'], ['q22', 'sidequests'],
    ]);
    expect(groupWorldQuests(entries).map(({ id, quests: grouped }) => [id, grouped.length])).toEqual([
      ['leaf', 8], ['frost', 3], ['sand', 3], ['ruins', 5], ['sidequests', 3],
    ]);
  });

  it('uses distinct explicit wording for local backup, cloud upgrade and preview simulation', () => {
    const local = saveUpgradePrompt({ formatVersion: 4, source: 'local' });
    expect(local.confirmLabel).toBe('備份 format4 並升級繼續');
    expect(local.explanation).toContain('format4 本機存檔');
    expect(local.explanation).toContain('備份原始存檔');
    expect(local.explanation).toContain('確認前不會改寫原件');

    const cloud = saveUpgradePrompt({ formatVersion: 4, source: 'cloud' });
    expect(cloud.confirmLabel).toContain('確認升級雲端 format4');
    expect(cloud.confirmLabel).not.toContain('備份');
    expect(cloud.explanation).toContain('不建立本機備份');

    const preview = saveUpgradePrompt({ formatVersion: 4, source: 'preview' });
    expect(preview.confirmLabel).toContain('模擬升級');
    expect(preview.explanation).toContain('不保存至正式帳號');
    expect(local.temporaryLabel).toBe('暫不升級，暫時遊玩（不保存）');
  });

  it('dispatches only the confirmed format-upgrade and active frost marker inspect commands', () => {
    expect(saveUpgradeConfirmCommand({ formatVersion: 4, source: 'local' }))
      .toEqual({ type: 'confirmSaveUpgrade', payload: {} });
    expect(saveUpgradeConfirmCommand(null)).toBeNull();
    expect(frostRouteMarkerInspectCommand('frost-route-marker', 'active'))
      .toEqual({ type: 'inspect', payload: { targetId: 'frost-route-marker' } });
    expect(frostRouteMarkerInspectCommand('ruins-stele-west', 'active')).toBeNull();
    expect(frostRouteMarkerInspectCommand('frost-route-marker', 'ready')).toBeNull();
  });
});
