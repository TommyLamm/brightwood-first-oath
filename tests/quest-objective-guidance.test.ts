import { describe, expect, it } from 'vitest';
import { startNewGame } from '../src/app/gameplay.js';
import { findTrackedQuestRoute } from '../src/app/quest-route.js';
import { rulesCatalog } from '../src/content/rules/index.js';
import { classCatalog, trialObjectiveTargetId } from '../src/content/world/class-quests.js';
import { worldCatalog } from '../src/content/world/index.js';
import type { PlayerJob, SaveData } from '../src/contracts/index.js';
import { getQuestView } from '../src/domain/quests/index.js';
import { isQuestMonsterTarget, questTargets, selectTrackerQuest } from '../src/domain/quests/selection.js';
import { objectivePlaces } from '../src/ui/illustrated-panels.js';
import { resolveQuestMapTarget } from '../src/ui/local-map-model.js';
import { questObjectiveCue, questObjectiveDropSource } from '../src/ui/quest-cue.js';

const catalog = { rules: rulesCatalog, world: worldCatalog };
const jobs = ['swordsman', 'archer', 'mage', 'rogue'] as const satisfies readonly PlayerJob[];

function atQuestStage(questId: string, job: PlayerJob): SaveData {
  let id = 0;
  const started = startNewGame('旅人', catalog, () => `guidance-${++id}`, job);
  if ('error' in started) throw Error(started.error);
  const base = started.gameplay.saveData;
  const quests: SaveData['quests'] = { [questId]: { status: 'active', counters: {} } };
  const claimPrerequisites = (id: string): void => {
    for (const prerequisite of worldCatalog.quests[id]!.prerequisiteIds) {
      if (quests[prerequisite]) continue;
      quests[prerequisite] = { status: 'claimed', counters: {} };
      claimPrerequisites(prerequisite);
    }
  };
  claimPrerequisites(questId);
  return { ...base, quests, player: { ...base.player, job, level: rulesCatalog.progression.maxLevel } };
}

describe.each(jobs)('%s quest objective guidance', (job) => {
  it.each(Object.keys(worldCatalog.quests))('tracks and routes each unfinished objective in %s', (questId) => {
    const save = atQuestStage(questId, job);
    const forJob = classCatalog(catalog, save.player);
    const quest = getQuestView(save, questId, forJob);
    expect(quest.status).toBe('active');
    for (const objective of quest.objectives) {
      const context = `${questId} ${objective.type} ${objective.targetId}`;
      const tracked = { ...quest, objectives: [objective] };
      expect(selectTrackerQuest([tracked], questId), context).toBe(tracked);
      expect(objective.current, context).toBeLessThan(objective.required);
      expect(questObjectiveCue(objective), context).toBeTruthy();
      expect(objectivePlaces({ catalog: forJob }, questId, objective), context).not.toBe('');
      const map = resolveQuestMapTarget(forJob, save, tracked);
      const route = findTrackedQuestRoute(save, forJob, [tracked], questId);
      expect(map, context).toBeDefined();
      expect(route?.mapId, context).toBe(map!.id);
      const targets = questTargets(tracked, forJob);

      switch (objective.type) {
        case 'reach':
          expect(map!.id, context).toBe(objective.targetId);
          break;
        case 'inspect': {
          const npcId = trialObjectiveTargetId(objective.targetId);
          expect(targets.npcs.has(npcId) && map!.npcs.some((npc) => npc.npcId === npcId), context).toBe(true);
          break;
        }
        case 'kill':
          expect(isQuestMonsterTarget(targets, map!.id, objective.targetId), context).toBe(true);
          expect(map!.monsters.some((spawn) => spawn.monsterId === objective.targetId), context).toBe(true);
          break;
        case 'collect':
        case 'equip': {
          const source = questObjectiveDropSource({ catalog: forJob }, questId, objective);
          expect(targets.items.has(objective.targetId), context).toBe(true);
          expect(source, context).toBeDefined();
          expect(isQuestMonsterTarget(targets, map!.id, source!.id), context).toBe(true);
          expect(map!.monsters.some((spawn) => spawn.monsterId === source!.id), context).toBe(true);
          break;
        }
      }
    }
  });
});
