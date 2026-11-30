import { describe, expect, it } from 'vitest';
import type { QuestView } from '../src/contracts/definitions.js';
import { rulesCatalog } from '../src/content/rules/index.js';
import { worldCatalog } from '../src/content/world/index.js';
import { startNewGame } from '../src/app/gameplay.js';
import { findQuestExit } from '../src/app/quest-route.js';
import { getQuestView } from '../src/domain/quests/index.js';
import { isQuestMonsterTarget, questDestinationMapIds, questTargets } from '../src/domain/quests/selection.js';
import { chooseJournalQuest, objectivePlaces } from '../src/ui/illustrated-panels.js';
import { questObjectiveDropSource } from '../src/ui/quest-cue.js';

const catalog = { rules: rulesCatalog, world: worldCatalog };

function quest(questId: string, status: QuestView['status']): QuestView {
  return { questId, title: questId, status, objectives: [], reward: { exp: 0, coins: 0, items: [] } };
}

describe('visual quest journal selection', () => {
  it('prioritizes a ready quest and preserves an explicit selection without changing quest state', () => {
    const quests = [quest('q01', 'active'), quest('q02', 'ready'), quest('q03', 'available'), quest('q04', 'locked')];
    const before = JSON.stringify(quests);
    expect(chooseJournalQuest(quests, null)?.questId).toBe('q02');
    expect(chooseJournalQuest(quests, 'q04')?.questId).toBe('q04');
    expect(chooseJournalQuest(quests, 'removed-quest')?.questId).toBe('q02');
    expect(JSON.stringify(quests)).toBe(before);
  });

  it.each([
    ['q03', 'forest-seed', 'slime', 'forest-edge', '嫩芽林道'],
    ['q09', 'frost-fang', 'frost-wolf', 'frost-shore', '雪痕海岸'],
    ['q10', 'ice-shell', 'frost-crab', 'frost-pine-pass', '霜松隘道'],
    ['q12', 'amber-scale', 'sand-scorpion', 'sand-glass-shore', '琥珀砂岸'],
    ['q20', 'muted-bell-fragment', 'ruins-bell-prowler', 'ruins-echo-gallery', '回聲長廊'],
  ])('shares the %s collection source between guidance and map destinations', (questId, itemId, monsterId, mapId, place) => {
    const objective = { type: 'collect', targetId: itemId, current: 0, required: 6 } as const;
    // Leave only the collection unfinished, even when the quest also requires kills.
    const active = { ...quest(questId, 'active'), objectives: [objective] };
    const targets = questTargets(active, catalog);
    expect(questObjectiveDropSource({ catalog }, questId, objective)?.id).toBe(monsterId);
    expect(objectivePlaces({ catalog }, questId, objective)).toBe(place);
    expect(isQuestMonsterTarget(targets, mapId, monsterId)).toBe(true);
    expect(questDestinationMapIds(worldCatalog, targets)).toEqual(new Set([mapId]));
  });
  it('shows the mine as the golem objective location for the mine investigation', () => {
    const objective = { type: 'kill', targetId: 'golem', current: 0, required: 6 } as const;
    expect(objectivePlaces({ catalog }, 'q07', objective)).toBe('古礦入口');
  });
  it('lists both areas where Sunwell beetles count for the rest-stop quest', () => {
    const objective = { type: 'kill', targetId: 'sunwell-beetle', current: 0, required: 2 } as const;
    expect(objectivePlaces({ catalog }, 'q22', objective)).toBe('砂丘關道／日井盆地');
  });
  it.each([
    ['swordsman', 'steel-sword'], ['archer', 'steel-bow'], ['mage', 'steel-staff'], ['rogue', 'steel-dagger'],
  ] as const)('guides a %s to a missing q06 weapon and back to the equipment view once owned', (job, weaponId) => {
    let id = 0;
    const started = startNewGame('旅人', catalog, () => `quest-item-${++id}`, job);
    if ('error' in started) throw Error(started.error);
    const base = started.gameplay.saveData;
    const missing = {
      ...base,
      location: { mapId: 'town', spawnId: 'center' },
      player: { ...base.player, job, level: 21, bag: [{ itemId: 'ridge-emblem', quantity: 6 }] },
      quests: {
        ...Object.fromEntries(['q01', 'q02', 'q03', 'q04', 'q05'].map((key) => [key, { status: 'claimed' as const, counters: {} }])),
        q06: { status: 'active' as const, counters: {} },
      },
    };
    const view = getQuestView(missing, 'q06', catalog);
    const objective = view.objectives.find(({ type }) => type === 'equip')!;
    expect(objective.targetId).toBe(weaponId);
    expect(questObjectiveDropSource({ catalog }, view.questId, objective)?.id).toBe('boar');
    expect(objectivePlaces({ catalog }, view.questId, objective)).toBe('赤岩山徑');
    expect(findQuestExit(missing, catalog, [view], view.questId)).toBe('town:east');
    expect(isQuestMonsterTarget(questTargets(view, catalog), 'red-ridge', 'boar')).toBe(true);

    const owned = { ...missing, player: { ...missing.player, bag: [...missing.player.bag, { itemId: weaponId, quantity: 1 }] } };
    const ownedView = getQuestView(owned, 'q06', catalog);
    const ownedObjective = ownedView.objectives.find(({ type }) => type === 'equip')!;
    expect(questObjectiveDropSource({ catalog }, ownedView.questId, ownedObjective)).toBeUndefined();
    expect(objectivePlaces({ catalog }, ownedView.questId, ownedObjective)).toBe('裝備欄');
    expect(questTargets(ownedView, catalog).monsters.size).toBe(0);
  });
  it('handles a new adventure, completed chapter and empty catalog', () => {
    expect(chooseJournalQuest([quest('q01', 'available'), quest('q02', 'locked')], null)?.questId).toBe('q01');
    expect(chooseJournalQuest([quest('q01', 'claimed'), quest('q02', 'claimed')], null)?.questId).toBe('q02');
    expect(chooseJournalQuest([], null)).toBeUndefined();
  });
});
