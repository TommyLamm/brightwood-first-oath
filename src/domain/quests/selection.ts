import type { ContentCatalog, MapDef, MonsterDef, QuestDef, QuestView, WorldCatalog } from '../../contracts/definitions.js';
import type { MovementConfig, PlayerProgress } from '../../contracts/types.js';
import { questDropByQuest } from '../../content/rules/monsters.js';
import { classItemId, trialObjectiveTargetId } from '../../content/world/class-quests.js';
import { atlasScopeForMapId } from '../../content/world/maps.js';
import { directLadderRoutes } from '../movement/index.js';

export type QuestTargets = {
  maps: ReadonlySet<string>;
  npcs: ReadonlySet<string>;
  monsters: ReadonlyMap<string, ReadonlySet<string> | null>;
  items: ReadonlySet<string>;
};

type QuestNpcState = 'available' | 'ready';
type QuestNpcDefinitions = Readonly<Record<string, Pick<QuestDef, 'giverNpcId' | 'turnInNpcId'>>>;
const markerCache = new WeakMap<readonly QuestView[], { quests: QuestNpcDefinitions; states: ReadonlyMap<string, QuestNpcState> }>();

/** Turn-ins take precedence over new quests, regardless of projection order. */
export function questMarkerStates(questViews: readonly QuestView[], quests: QuestNpcDefinitions): ReadonlyMap<string, QuestNpcState> {
  const cached = markerCache.get(questViews);
  if (cached?.quests === quests) return cached.states;
  const states = new Map<string, QuestNpcState>();
  for (const view of questViews) {
    const quest = quests[view.questId];
    if (!quest) continue;
    const giver = view.giverNpcId ?? quest.giverNpcId;
    const turnIn = view.turnInNpcId ?? quest.turnInNpcId;
    if (view.status === 'available' && !states.has(giver)) states.set(giver, 'available');
    if (view.status === 'ready') states.set(turnIn, 'ready');
  }
  markerCache.set(questViews, { quests, states });
  return states;
}

export function isTrackableQuest(quest: QuestView | undefined): quest is QuestView {
  return quest?.status === 'available' || quest?.status === 'active' || quest?.status === 'ready';
}

/** An explicit choice takes priority over the automatic ready, active, available order. */
export function selectTrackerQuest(quests: readonly QuestView[], trackedQuestId: string | null): QuestView | undefined {
  const tracked = quests.find((quest) => quest.questId === trackedQuestId);
  if (isTrackableQuest(tracked)) return tracked;
  return quests.find((quest) => quest.status === 'ready')
    ?? quests.find((quest) => quest.status === 'active')
    ?? quests.find((quest) => quest.status === 'available');
}

export function questStageMaps(world: WorldCatalog, questId: string): MapDef[] {
  const prerequisites = new Set<string>();
  const addPrerequisites = (id: string): void => {
    for (const prerequisite of world.quests[id]?.prerequisiteIds ?? []) {
      if (prerequisites.has(prerequisite)) continue;
      prerequisites.add(prerequisite);
      addPrerequisites(prerequisite);
    }
  };
  addPrerequisites(questId);

  const reachable = new Set(['camp']);
  for (const mapId of reachable) {
    for (const portal of world.maps[mapId]?.portals ?? []) {
      if (portal.requiredQuestId === null || prerequisites.has(portal.requiredQuestId)) reachable.add(portal.targetMapId);
    }
  }
  return Object.values(world.maps).filter(({ id }) => reachable.has(id));
}

/** Prefer an explicit destination or a single reachable map that contains every kill target. */
export function questKillMaps(
  world: WorldCatalog, questId: string, monsterId: string, { includeReachAlternatives = false } = {},
): MapDef[] {
  const objectives = world.quests[questId]?.objectives ?? [];
  const candidates = questStageMaps(world, questId).filter((map) => map.monsters.some((spawn) => spawn.monsterId === monsterId));
  const destinations = candidates.filter((map) => objectives.some((objective) => objective.type === 'reach' && objective.targetId === map.id));
  if (destinations.length) return includeReachAlternatives ? candidates : destinations;
  const kills = objectives.filter(({ type }) => type === 'kill');
  if (kills.length < 2) return candidates;
  const shared = candidates.filter((map) => kills.every(({ targetId }) => map.monsters.some((spawn) => spawn.monsterId === targetId)));
  return shared.length ? shared : candidates;
}

/** The preferred source for guidance, including the maps open at this quest stage. */
export function questCollectionSource(
  { world, rules }: ContentCatalog, questId: string, itemId: string,
  player?: Pick<PlayerProgress, 'job' | 'plannedJob'>,
): { monster: MonsterDef; maps: MapDef[] } | undefined {
  const quest = world.quests[questId];
  const stageMaps = questStageMaps(world, questId);
  const conditional = questDropByQuest[questId];
  const dropsItem = (monsterId: string) => conditional?.itemId === itemId
    ? monsterId === conditional.monsterId
    : rules.monsters[monsterId]?.drops.some((drop) =>
      drop.chance > 0 && (player ? classItemId(drop.itemId, player) : drop.itemId) === itemId);
  const sourceMaps = stageMaps.filter((map) => map.monsters.some(({ monsterId }) => dropsItem(monsterId)));
  const giverMap = stageMaps.find((map) => map.npcs.some(({ npcId }) => npcId === quest?.giverNpcId));
  const localMaps = giverMap ? sourceMaps.filter(({ id }) => atlasScopeForMapId(id) === atlasScopeForMapId(giverMap.id)) : [];
  const preferredMaps = localMaps.length ? localMaps : sourceMaps;
  const sourceIds = preferredMaps.flatMap((map) => map.monsters.map(({ monsterId }) => monsterId)).filter(dropsItem);
  const monsterId = quest?.objectives.find((objective) => objective.type === 'kill' && sourceIds.includes(objective.targetId))?.targetId
    ?? sourceIds[0];
  const monster = monsterId && rules.monsters[monsterId];
  return monster ? { monster, maps: preferredMaps.filter((map) => map.monsters.some((spawn) => spawn.monsterId === monsterId)) } : undefined;
}

export function isQuestMonsterTarget(targets: QuestTargets, mapId: string, monsterId: string): boolean {
  const maps = targets.monsters.get(monsterId);
  return maps === null || maps?.has(mapId) === true;
}

export function questTargets(
  quest: QuestView | undefined, catalog: ContentCatalog, { includeReachAlternatives = false } = {},
): QuestTargets {
  const maps = new Set<string>();
  const npcs = new Set<string>();
  const monsters = new Map<string, Set<string> | null>();
  const items = new Set<string>();
  const addMonster = (monsterId: string, mapIds: readonly string[]): void => {
    const known = monsters.get(monsterId);
    monsters.set(monsterId, mapIds.length && known !== null ? new Set([...(known ?? []), ...mapIds]) : null);
  };
  if (quest?.status === 'available' && quest.giverNpcId) npcs.add(quest.giverNpcId);
  if (quest?.status === 'ready' && quest.turnInNpcId) npcs.add(quest.turnInNpcId);
  if (quest?.status === 'active') {
    for (const objective of quest.objectives) {
      if (objective.current >= objective.required) continue;
      switch (objective.type) {
        case 'reach': maps.add(objective.targetId); break;
        case 'inspect': npcs.add(trialObjectiveTargetId(objective.targetId)); break;
        case 'kill': {
          const killMaps = questKillMaps(catalog.world, quest.questId, objective.targetId, { includeReachAlternatives });
          addMonster(objective.targetId, killMaps.map(({ id }) => id));
          break;
        }
        case 'collect': {
          items.add(objective.targetId);
          const source = questCollectionSource(catalog, quest.questId, objective.targetId);
          if (source) addMonster(source.monster.id, source.maps.map(({ id }) => id));
          break;
        }
        case 'equip': {
          items.add(objective.targetId);
          const source = objective.equipmentDropSource;
          if (source) addMonster(source.monsterId, source.mapIds);
          break;
        }
      }
    }
  }
  return { maps, npcs, monsters, items };
}

export function questDestinationMapIds(world: WorldCatalog, targets: QuestTargets): ReadonlySet<string> {
  const maps = new Set(targets.maps);
  if (targets.npcs.size === 0 && targets.monsters.size === 0) return maps;
  for (const map of Object.values(world.maps)) {
    if (map.npcs.some(({ npcId }) => targets.npcs.has(npcId))
      || map.monsters.some(({ monsterId }) => isQuestMonsterTarget(targets, map.id, monsterId))) maps.add(map.id);
  }
  return maps;
}

export function questLadderRoutes(map: MapDef, config: MovementConfig, targets: QuestTargets): ReturnType<typeof directLadderRoutes> {
  if (targets.npcs.size === 0) return [];
  return directLadderRoutes(map, config, map.npcs.filter(({ npcId }) => targets.npcs.has(npcId)));
}
