import { describe, expect, it } from 'vitest';
import { deriveMovementHint } from '../src/app/movement-hint.js';
import { contextHint } from '../src/ui/context-hint.js';
import { closestDirectLadder, createMovement, directLadderRoutes, stepMovement } from '../src/domain/movement/index.js';
import { createInitialAppState, createUiSnapshot } from '../src/app/state.js';
import { makeWorldSnapshot, startNewGame } from '../src/app/gameplay.js';
import { rulesCatalog } from '../src/content/rules/index.js';
import { worldCatalog } from '../src/content/world/index.js';

const config = rulesCatalog.movement;
const platform = { id: 'hint-platform', x1: 50, x2: 350, y1: 500, y2: 500, dropThrough: true };
const map = { ...worldCatalog.maps.camp!, npcs: [], portals: [], footholds: [platform],
  ladders: [{ id: 'hint-ladder', x: 100, topY: 400, bottomY: 600 }] };
const keys = { climbUp: 'W', climbDown: 'S', jump: 'Space', interact: 'E', pickup: 'Z', attack: 'Ctrl', skill1: '1',
  moveLeft: 'A', moveRight: 'D' };

describe('contextual movement controls', () => {
  it('guides a raised quest target through a ladder that actually reaches its platform', () => {
    const town = worldCatalog.maps.town!;
    const low = town.npcs.find(({ npcId }) => npcId === 'archery-target-low')!;
    const high = town.npcs.find(({ npcId }) => npcId === 'archery-target-high')!;
    const ground = town.footholds.find(({ y1, y2 }) => y1 === low.y && y2 === low.y)!;
    const balcony = town.footholds.find(({ y1, x1, x2 }) => y1 === high.y && x1 <= high.x && high.x <= x2)!;
    const player = { ...createMovement(low), mode: 'grounded' as const, footholdId: ground.id };

    const routes = directLadderRoutes(town, config, [high]);
    expect(closestDirectLadder(routes, player)).toMatchObject({ ladder: { x: 650 }, direction: 'up' });
    expect(closestDirectLadder(directLadderRoutes(town, config, [low, high]), player)).toBeUndefined();
    expect(closestDirectLadder(routes, { ...player, mode: 'climbing' })).toBeUndefined();
    expect(closestDirectLadder(directLadderRoutes(town, config, [low]), {
      ...player, position: high, footholdId: balcony.id,
    })).toMatchObject({ ladder: { x: 650 }, direction: 'down' });
  });

  it('uses the same horizontal and vertical ladder range as actual attachment', () => {
    for (const [x, y, allowed] of [[116, 500, true], [117, 500, false], [100, 650, false]] as const) {
      const state = createMovement({ x, y });
      const hint = deriveMovementHint(state, map, config);
      const next = stepMovement(state, { moveX: 0, climbY: -1, jumpPressed: false, downHeld: false }, map, config, 1 / 60, 100);
      expect(hint?.kind === 'climb').toBe(allowed);
      expect(next.mode === 'climbing').toBe(allowed);
    }
  });

  it('only advertises down-jump while standing on a drop-through platform', () => {
    const standing = { ...createMovement({ x: 250, y: 500 }), mode: 'grounded' as const, footholdId: platform.id };
    expect(deriveMovementHint(standing, map, config)).toEqual({ targetKey: 'drop:hint-platform', kind: 'drop', position: { x: 250, y: 500 } });
    expect(deriveMovementHint({ ...standing, mode: 'airborne' }, map, config)).toBeNull();
    expect(deriveMovementHint(standing, { ...map, footholds: [{ ...platform, dropThrough: false }] }, config)).toBeNull();
    expect(deriveMovementHint({ ...standing, mode: 'dead' }, map, config)).toBeNull();
    expect(deriveMovementHint(standing, undefined, config)).toBeNull();
  });

  it('keeps custom bindings in both climbing and down-jump reminders', () => {
    expect(contextHint({ movementHint: { kind: 'drop', targetKey: 'drop:p' } }, (action) => keys[action])?.text)
      .toBe('S + Space 向下跳落');
    expect(contextHint({ movementHint: { kind: 'climb', targetKey: 'climb:l', attached: true, direction: 'both' } }, (action) => keys[action])?.text)
      .toBe('W / S 攀爬｜Space 跳離');
  });

  it('advertises the useful direction at each ladder endpoint', () => {
    for (const [y, expected] of [[400, 'S 攀爬'], [600, 'W 攀爬']] as const) {
      const movementHint = deriveMovementHint(createMovement({ x: 100, y }), map, config);
      expect(contextHint({ movementHint }, (action) => keys[action])?.text).toBe(expected);
    }
  });

  it('identifies the route above a ladder beside a different ground exit', () => {
    const catalog = { rules: rulesCatalog, world: worldCatalog };
    const initial = createInitialAppState(68, 'upper-exit-hint');
    const started = startNewGame('旅人', catalog, initial.nextEntityId);
    if ('error' in started) throw new Error(started.error);
    const { gameplay } = started;
    gameplay.saveData.location = { mapId: 'sand-glass-shore', spawnId: 'left' };
    gameplay.saveData.quests = { q14: { status: 'claimed', counters: { 'sunwell-sentinel': 1 } } };
    gameplay.movement = { ...gameplay.movement, position: { x: 160, y: 600 }, mode: 'grounded' };
    const state = { ...initial, screen: 'playing' as const, catalog, gameplay };
    const text = () => contextHint(createUiSnapshot(state)!, (action) => keys[action])?.text;
    expect(text()).toBe('W 攀爬至潮痕營站入口\nE 前往：雪痕海岸');

    gameplay.saveData.quests.q14 = { status: 'active', counters: { 'sunwell-sentinel': 1 } };
    expect(text()).toBe('E 前往：雪痕海岸\nW 攀爬');
  });

  it('gives interactions priority and retains the exact locked-portal explanation', () => {
    const view = { movementHint: { kind: 'climb' as const, targetKey: 'climb:l', attached: false, direction: 'both' as const },
      interactionHint: { targetKey: 'portal:p', kind: 'portal' as const, label: '木葉鎮', blockedMessage: '請先回報任務。' } };
    expect(contextHint(view, (action) => keys[action])).toEqual({
      targetKey: 'portal:p',
      text: '木葉鎮未開放｜請先回報任務。',
      parts: [{ portalLock: true }, '木葉鎮未開放｜請先回報任務。'],
    });
    const routed = { ...view.interactionHint, blockedMessage: '向森芽回報後才能前往木葉鎮。' };
    expect(contextHint({ ...view, interactionHint: routed }, (action) => keys[action])?.text)
      .toBe(routed.blockedMessage);
    const npc = { ...view.interactionHint, kind: 'npc' as const, label: '森芽', blockedMessage: null };
    expect(contextHint({ ...view, interactionHint: npc }, (action) => keys[action])?.text)
      .toBe('E 互動：森芽\nW / S 攀爬');
    expect(contextHint({ ...view, interactionHint: npc, movementHint: { ...view.movementHint, attached: true } }, (action) => keys[action])?.text)
      .toBe('E 互動：森芽\nW / S 攀爬｜Space 跳離');
    expect(contextHint({ interactionHint: npc, movementHint: { kind: 'drop', targetKey: 'drop:p' } }, (action) => keys[action])?.text)
      .toBe('E 互動：森芽\nS + Space 向下跳落');
    expect(contextHint({}, (action) => keys[action])).toBeNull();
  });

  it('derives from live movement and hides reminders while paused, behind a panel or awaiting resume', () => {
    const catalog = { rules: rulesCatalog, world: { ...worldCatalog, maps: { ...worldCatalog.maps, camp: map } } };
    const initial = createInitialAppState(68, 'movement-hint');
    const started = startNewGame('旅人', catalog, initial.nextEntityId);
    if ('error' in started) throw new Error(started.error);
    const gameplay = started.gameplay;
    gameplay.movement = { ...gameplay.movement, position: { x: 250, y: 500 }, mode: 'grounded', footholdId: platform.id };
    const state = { ...initial, screen: 'playing' as const, catalog, gameplay };
    const saved = JSON.stringify(gameplay.saveData);
    expect(createUiSnapshot(state)?.movementHint?.kind).toBe('drop');
    expect(createUiSnapshot({ ...state, screen: 'paused' })?.movementHint).toBeNull();
    expect(createUiSnapshot({ ...state, panels: ['inventory'] })?.movementHint).toBeNull();
    expect(createUiSnapshot({ ...state, focusResumeRequired: true })?.movementHint).toBeNull();
    gameplay.movement = { ...gameplay.movement, position: { x: 100, y: 500 }, mode: 'climbing', ladderId: 'hint-ladder', footholdId: null };
    expect(createUiSnapshot(state)?.movementHint).toMatchObject({ targetKey: 'climb:hint-ladder', kind: 'climb', attached: true });
    expect(makeWorldSnapshot(gameplay, catalog, 0, { showMovementGuide: true }).movementGuide)
      .toEqual({ targetKey: 'climb:hint-ladder', kind: 'climb', attached: true, direction: 'both', ladder: map.ladders[0] });
    expect(makeWorldSnapshot(gameplay, catalog, 0).movementGuide).toBeNull();
    expect(JSON.stringify(gameplay.saveData)).toBe(saved);
  });
});
