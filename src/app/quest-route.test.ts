import { describe, expect, it } from 'vitest';
import type { SaveData } from '../contracts/index.js';
import { rulesCatalog } from '../content/rules/index.js';
import { worldCatalog } from '../content/world/index.js';
import { getQuestViews } from '../domain/quests/index.js';
import { isQuestMonsterTarget, questTargets } from '../domain/quests/selection.js';
import { startNewGame } from './gameplay.js';
import { findQuestExit, findTrackedQuestRoute } from './quest-route.js';

const catalog = { rules: rulesCatalog, world: worldCatalog };

function investigating(): SaveData {
  let nextId = 0;
  const game = startNewGame('旅人', catalog, () => `route-${++nextId}`);
  if ('error' in game) throw Error(game.error);
  return {
    ...game.gameplay.saveData,
    location: { mapId: 'town', spawnId: 'center' },
    visitedMaps: ['camp', 'town', 'forest-edge'],
    quests: {
      q01: { status: 'claimed', counters: { snail: 3 } },
      q02: { status: 'claimed', counters: { town: 1 } },
      q03: { status: 'claimed', counters: {} },
      q04: { status: 'active', counters: { mushroom: 0 } },
    },
  };
}

describe('tracked quest exits', () => {
  it('points to the next exit on a multi-map route and stops at the destination', () => {
    const save = investigating();
    const views = getQuestViews(save, catalog);
    expect(findQuestExit(save, catalog, views, 'q04')).toBe('town:east');
    expect(findTrackedQuestRoute(save, catalog, views, 'q04')).toEqual({
      mapId: 'mushroom-wood',
      steps: [
        { fromMapId: 'town', toMapId: 'forest-edge', exitId: 'town:east' },
        { fromMapId: 'forest-edge', toMapId: 'mushroom-wood', exitId: 'forest-edge:east' },
      ],
    });
    const forest = { ...save, location: { mapId: 'forest-edge', spawnId: 'left' } };
    expect(findQuestExit(forest, catalog, views, 'q04')).toBe('forest-edge:east');
    const destination = { ...save, location: { mapId: 'mushroom-wood', spawnId: 'left' } };
    expect(findQuestExit(destination, catalog, views, 'q04')).toBeNull();
  });

  it('excludes a route if its required quest is no longer claimed', () => {
    const save = investigating();
    const views = getQuestViews(save, catalog);
    expect(findQuestExit(save, catalog, views, 'q04')).toBe('town:east');
    const blocked: SaveData = { ...save, quests: { ...save.quests, q03: { status: 'active', counters: {} } } };
    expect(findQuestExit(blocked, catalog, views, 'q04')).toBeNull();
  });

  it.each([0, 6])('leads to the mine even if the sentinel count is already %i', (sentinel) => {
    const base = investigating();
    const save: SaveData = {
      ...base,
      location: { mapId: 'red-ridge', spawnId: 'left' },
      visitedMaps: [...base.visitedMaps, 'mushroom-wood', 'red-ridge'],
      player: { ...base.player, level: 25 },
      quests: {
        ...base.quests,
        q04: { status: 'claimed', counters: { mushroom: 6 } },
        q05: { status: 'claimed', counters: { boar: 8 } },
        q06: { status: 'claimed', counters: {} },
        q07: { status: 'active', counters: { golem: 0, sentinel } },
      },
    };
    const views = getQuestViews(save, catalog);
    expect(findQuestExit(save, catalog, views, 'q07')).toBe('red-ridge:east');
    const targets = questTargets(views.find(({ questId }) => questId === 'q07'), catalog, { includeReachAlternatives: true });
    expect(isQuestMonsterTarget(targets, 'mine-gate', 'golem')).toBe(true);
    expect(isQuestMonsterTarget(targets, 'red-ridge', 'golem')).toBe(false);
  });

  it('leads to the Sunwell Basin for the rest-stop quest even when beetles are present in the pass', () => {
    const base = investigating();
    const claimed = Object.fromEntries(Array.from({ length: 13 }, (_, index) =>
      ['q' + String(index + 1).padStart(2, '0'), { status: 'claimed' as const, counters: {} }],
    ));
    const save: SaveData = {
      ...base,
      location: { mapId: 'sand-dune-pass', spawnId: 'left' },
      visitedMaps: [...base.visitedMaps, 'sand-glass-shore', 'sand-dune-pass'],
      player: { ...base.player, level: 30 },
      quests: { ...claimed, q22: { status: 'active', counters: {} } },
    };
    const views = getQuestViews(save, catalog);
    expect(findQuestExit(save, catalog, views, 'q22')).toBe('sand-dune-pass:east');
    const quest = views.find(({ questId }) => questId === 'q22');
    const targets = questTargets(quest, catalog);
    expect(isQuestMonsterTarget(targets, 'sand-sunwell-basin', 'sunwell-beetle')).toBe(true);
    expect(isQuestMonsterTarget(targets, 'sand-dune-pass', 'sunwell-beetle')).toBe(false);
    const markers = questTargets(quest, catalog, { includeReachAlternatives: true });
    expect(isQuestMonsterTarget(markers, 'sand-dune-pass', 'sunwell-beetle')).toBe(true);
  });
});
