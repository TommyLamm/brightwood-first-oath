import type { ContentCatalog, MapDef, PlayerJob, QuestView, SaveData, Vec2 } from '../contracts/index.js';
import { specializationMentors } from '../content/rules/specializations.js';
import { getQuestView } from '../domain/quests/index.js';

type NpcPlacement = MapDef['npcs'][number];
type Portal = MapDef['portals'][number];

export const INTERACTION_RANGE_PX = 64;

export type InteractionTarget =
  | { kind: 'npc'; placement: Readonly<NpcPlacement> }
  | { kind: 'portal'; portal: Readonly<Portal> };

function nearestWithin<T extends Readonly<Vec2>>(
  placements: readonly T[],
  position: Readonly<Vec2>,
  radius: number,
  id: (placement: T) => string,
): T | null {
  let nearest: T | null = null;
  let bestDistance = radius;
  for (const placement of placements) {
    const distance = Math.hypot(placement.x - position.x, placement.y - position.y);
    if (distance < bestDistance
      || (distance === bestDistance && (!nearest || id(placement).localeCompare(id(nearest)) < 0))) {
      nearest = placement;
      bestDistance = distance;
    }
  }
  return nearest;
}

export function nearestNpcPlacement(
  map: MapDef | undefined,
  position: Readonly<Vec2>,
  radius: number,
): Readonly<NpcPlacement> | null {
  return map ? nearestWithin(map.npcs, position, radius, ({ npcId }) => npcId) : null;
}

export function canTradeWithMerchant(
  map: MapDef | undefined,
  position: Readonly<Vec2>,
  activeNpcId: string | undefined,
): boolean {
  return activeNpcId === 'merchant'
    && nearestNpcPlacement(map, position, INTERACTION_RANGE_PX)?.npcId === activeNpcId;
}

export function isNearSpecializationMentor(map: MapDef | undefined, position: Readonly<Vec2>, job: PlayerJob): boolean {
  return map?.id === 'town'
    && nearestNpcPlacement(map, position, INTERACTION_RANGE_PX)?.npcId === specializationMentors[job];
}

export function resolveInteractionTarget(
  map: MapDef | undefined,
  position: Readonly<Vec2>,
): InteractionTarget | null {
  const placement = nearestNpcPlacement(map, position, INTERACTION_RANGE_PX);
  if (placement) return { kind: 'npc', placement };
  if (!map) return null;

  const portal = nearestWithin(map.portals, position, INTERACTION_RANGE_PX, ({ id }) => id);
  return portal ? { kind: 'portal', portal } : null;
}

/** When interaction is out of range, name the closest target without activating it. */
export function interactionApproachMessage(
  map: MapDef | undefined, position: Readonly<Vec2>, catalog: ContentCatalog,
): string {
  const npc = nearestNpcPlacement(map, position, Infinity);
  const portal = map && nearestWithin(map.portals, position, Infinity, ({ id }) => id);
  const distance = (target: Readonly<Vec2>) => Math.hypot(target.x - position.x, target.y - position.y);
  const useNpc = npc && (!portal || distance(npc) <= distance(portal));
  const target = useNpc ? npc : portal;
  if (!target) return '附近沒有可以互動的對象或出入口。';

  const label = useNpc ? catalog.world.npcs[npc.npcId]?.name : portal && catalog.world.maps[portal.targetMapId]?.name;
  const name = useNpc ? label ?? '附近的人' : label ? '通往' + label + '的出口' : '附近的出口';
  const dx = target.x - position.x;
  const dy = target.y - position.y;
  const direction = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? '右側' : '左側') : (dy > 0 ? '下方' : '上方');
  return name + '在你' + direction + '，請靠近再互動。';
}

export function unclaimedPortalQuest(save: SaveData, portal: Readonly<Portal>): string | null {
  const questId = portal.requiredQuestId;
  return questId && save.quests[questId]?.status !== 'claimed' ? questId : null;
}

export function isPortalLocked(save: SaveData, portal: Readonly<Portal>): boolean {
  return save.player.level < portal.minLevel || unclaimedPortalQuest(save, portal) !== null;
}

export function portalBlockMessage(
  save: SaveData,
  portal: Readonly<Portal>,
  catalog: ContentCatalog,
  questView?: Pick<QuestView, 'questId' | 'status'>,
): string | null {
  if (save.player.level < portal.minLevel) return `需要等級 ${portal.minLevel} 才能通過。`;
  const questId = unclaimedPortalQuest(save, portal);
  if (!questId) return null;
  if (portal.id === 'town:ruins' && save.quests.q03?.status === 'active' && !save.visitedMaps.includes('forest-edge')) {
    return '潮痕營站航路將隨主線開放。前往嫩芽林道請繼續往右。';
  }

  const quest = catalog.world.quests[questId];
  const place = catalog.world.maps[portal.targetMapId]?.name ?? '前方';
  if (!quest) return `尚未完成通往${place}的任務。`;

  const npcName = (id: string) => catalog.world.npcs[id]?.name ?? '委託人';
  const status = questView?.questId === questId ? questView.status : getQuestView(save, questId, catalog).status;
  if (status === 'ready') return '向' + npcName(quest.turnInNpcId) + '回報「' + quest.name + '」並領獎後才能前往' + place + '。';
  if (status === 'active') return '完成任務「' + quest.name + '」並領獎後才能前往' + place + '。';
  if (status === 'locked') {
    const prerequisite = quest.prerequisiteIds.find((id) => save.quests[id]?.status !== 'claimed');
    if (prerequisite) {
      const name = catalog.world.quests[prerequisite]?.name ?? prerequisite;
      return '前往' + place + '需完成「' + quest.name + '」，請先完成「' + name + '」並領獎。';
    }
    if (save.player.level < quest.minLevel) {
      return '達到 Lv.' + quest.minLevel + ' 才能接取前往' + place + '所需的「' + quest.name + '」。';
    }
  }
  return '向' + npcName(quest.giverNpcId) + '接取「' + quest.name + '」，完成並領獎後才能前往' + place + '。';
}
