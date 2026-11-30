import type {
  BagStack,
  ContentCatalog,
  Id,
  QuestClaimPlan,
  QuestDef,
  QuestState,
  QuestView,
  Result,
  SaveData,
} from '../../contracts/index.js';
import { classCatalog, questForPlayer } from '../../content/world/class-quests.js';
import { questCollectionSource } from './selection.js';

export type QuestEvent =
  | { type: 'reached'; mapId: Id }
  | { type: 'killed'; monsterId: Id }
  | { type: 'inspected'; targetId: Id };

function cloneQuests(quests: Record<Id, QuestState>): Record<Id, QuestState> {
  return Object.fromEntries(Object.entries(quests).map(([id, state]) => [id, {
    status: state.status,
    counters: { ...state.counters },
  }])) as Record<Id, QuestState>;
}

function cloneStacks(stacks: BagStack[]): BagStack[] {
  return stacks.map((stack) => ({ ...stack }));
}

function cloneReward(reward: QuestDef['reward']): QuestDef['reward'] {
  return { ...reward, items: cloneStacks(reward.items) };
}

function countItem(data: SaveData, itemId: Id): number {
  return data.player.bag.reduce((sum, stack) => sum + (stack.itemId === itemId ? stack.quantity : 0), 0);
}

function objectiveCount(
  data: SaveData,
  questId: Id,
  objective: QuestDef['objectives'][number],
  catalog: ContentCatalog,
): number {
  switch (objective.type) {
    case 'kill':
      return data.quests[questId]?.counters[objective.targetId] ?? 0;
    case 'inspect':
      return data.quests[questId]?.counters[objective.targetId] ?? 0;
    case 'reach':
      return data.visitedMaps.includes(objective.targetId)
        ? objective.count
        : Math.min(objective.count, data.quests[questId]?.counters[objective.targetId] ?? 0);
    case 'collect':
      return countItem(data, objective.targetId);
    case 'equip': {
      const slot = catalog.rules.items[objective.targetId]?.slot;
      return slot && data.player.equipment[slot] === objective.targetId ? objective.count : 0;
    }
  }
}

function allPrerequisitesClaimed(data: SaveData, quest: QuestDef): boolean {
  return quest.prerequisiteIds.every((id) => data.quests[id]?.status === 'claimed');
}

function objectivesFor(data: SaveData, questId: Id, quest: QuestDef, catalog: ContentCatalog): QuestView['objectives'] {
  return quest.objectives.map((objective) => ({
    type: objective.type,
    targetId: objective.targetId,
    current: objectiveCount(data, questId, objective, catalog),
    required: objective.count,
  }));
}

function isReady(data: SaveData, questId: Id, quest: QuestDef, catalog: ContentCatalog): boolean {
  return objectivesFor(data, questId, quest, catalog).every(({ current, required }) => current >= required);
}

export function getQuestView(data: SaveData, questId: Id, catalog: ContentCatalog): QuestView {
  const quest = classCatalog(catalog, data.player).world.quests[questId];
  if (!quest) throw new RangeError(`Unknown quest ID: ${questId}`);

  const state = data.quests[questId];
  // Claimed quests consumed their items and may have unequipped gear since; report them as met.
  const objectives: QuestView['objectives'] = state?.status === 'claimed'
    ? quest.objectives.map((objective) => ({
      type: objective.type, targetId: objective.targetId, current: objective.count, required: objective.count,
    }))
    : objectivesFor(data, questId, quest, catalog);
  let status: QuestView['status'];
  if (state?.status === 'claimed') status = 'claimed';
  else if (state?.status === 'active') status = objectives.every(({ current, required }) => current >= required) ? 'ready' : 'active';
  else if (!allPrerequisitesClaimed(data, quest) || data.player.level < quest.minLevel) status = 'locked';
  else status = 'available';
  if (status === 'active') {
    for (const objective of objectives) {
      if (objective.type !== 'equip' || objective.current >= objective.required || countItem(data, objective.targetId)) continue;
      const source = questCollectionSource(catalog, questId, objective.targetId, data.player);
      if (source) objective.equipmentDropSource = { monsterId: source.monster.id, mapIds: source.maps.map(({ id }) => id) };
    }
  }

  return {
    questId,
    giverNpcId: quest.giverNpcId,
    turnInNpcId: quest.turnInNpcId,
    title: quest.name,
    status,
    objectives,
    reward: cloneReward(quest.reward),
  };
}

// UI and world snapshots read the same immutable progress branches between changes.
const questViewsByCatalog = new WeakMap<ContentCatalog, { data: SaveData; views: QuestView[] }>();

export function getQuestViews(data: SaveData, baseCatalog: ContentCatalog): QuestView[] {
  const catalog = classCatalog(baseCatalog, data.player);
  const cached = questViewsByCatalog.get(catalog);
  if (cached) {
    const previous = cached.data;
    if (previous.quests === data.quests && previous.visitedMaps === data.visitedMaps
      && previous.player.level === data.player.level && previous.player.bag === data.player.bag
      && previous.player.equipment === data.player.equipment) return cached.views;
  }
  const views = Object.keys(catalog.world.quests).map((id) => getQuestView(data, id, catalog));
  questViewsByCatalog.set(catalog, { data, views });
  return views;
}

function error<T>(code: 'INVALID' | 'LOCKED' | 'NOT_FOUND' | 'REQUIREMENT' | 'NOT_READY', message: string): Result<T> {
  return { ok: false, code, message };
}

export function acceptQuest(data: SaveData, questId: Id, catalog: ContentCatalog): Result<SaveData> {
  const base = catalog.world.quests[questId];
  const quest = base ? questForPlayer(base, data.player, catalog.rules.items) : undefined;
  if (!quest) return error('NOT_FOUND', `找不到任務資料（${questId}）。`);
  if (data.quests[questId]) return error('REQUIREMENT', `「${quest.name}」已經接取過了。`);
  if (!allPrerequisitesClaimed(data, quest)) return error('LOCKED', `請先完成前置任務，才能接取「${quest.name}」。`);
  if (data.player.level < quest.minLevel) return error('LOCKED', `「${quest.name}」需要達到 Lv.${quest.minLevel} 才能接取。`);

  const nextQuests = cloneQuests(data.quests);
  const counters: Record<Id, number> = {};
  for (const objective of quest.objectives) {
    if (objective.type === 'kill' || objective.type === 'reach' || objective.type === 'inspect') {
      counters[objective.targetId] = 0;
    }
  }
  nextQuests[questId] = { status: 'active', counters };
  return { ok: true, value: { ...data, quests: nextQuests } };
}

export function recordQuestEvent(
  quests: Record<Id, QuestState>,
  event: QuestEvent,
  world: ContentCatalog['world'],
  player: Pick<SaveData['player'], 'job' | 'plannedJob'> = { job: 'swordsman' },
): Record<Id, QuestState> {
  let nextQuests = quests;
  for (const [questId, state] of Object.entries(quests)) {
    if (state.status !== 'active') continue;
    const base = world.quests[questId];
    const quest = base ? questForPlayer(base, player) : undefined;
    if (!quest) continue;
    let counters = state.counters;
    for (const objective of quest.objectives) {
      const matches = (event.type === 'killed' && objective.type === 'kill' && objective.targetId === event.monsterId)
        || (event.type === 'reached' && objective.type === 'reach' && objective.targetId === event.mapId)
        || (event.type === 'inspected' && objective.type === 'inspect' && objective.targetId === event.targetId);
      if (!matches) continue;
      const before = counters[objective.targetId];
      const after = Math.min(objective.count, (before ?? 0) + 1);
      if (before === after) continue;
      if (counters === state.counters) counters = { ...counters };
      counters[objective.targetId] = after;
    }
    if (counters !== state.counters) {
      if (nextQuests === quests) nextQuests = { ...quests };
      nextQuests[questId] = { ...state, counters };
    }
  }
  return nextQuests;
}

export function planQuestClaim(data: SaveData, questId: Id, catalog: ContentCatalog): Result<QuestClaimPlan> {
  const base = catalog.world.quests[questId];
  const quest = base ? questForPlayer(base, data.player, catalog.rules.items) : undefined;
  if (!quest) return error('NOT_FOUND', `找不到任務資料（${questId}）。`);
  if (data.quests[questId]?.status !== 'active' || !isReady(data, questId, quest, catalog)) {
    return error('NOT_READY', `「${quest.name}」的目標尚未完成。`);
  }
  const requiredForRemoval = new Map<Id, number>();
  for (const stack of quest.consumeItems) {
    requiredForRemoval.set(stack.itemId, (requiredForRemoval.get(stack.itemId) ?? 0) + stack.quantity);
  }
  for (const [itemId, quantity] of requiredForRemoval) {
    if (countItem(data, itemId) < quantity) return error('NOT_READY', `交付「${quest.name}」需要 ${catalog.rules.items[itemId]?.name ?? itemId} ×${quantity}，背包裡的數量不足。`);
  }

  const nextQuests = cloneQuests(data.quests);
  nextQuests[questId] = { ...nextQuests[questId]!, status: 'claimed' };
  return {
    ok: true,
    value: {
      nextQuests,
      removeItems: cloneStacks(quest.consumeItems),
      reward: cloneReward(quest.reward),
    },
  };
}
