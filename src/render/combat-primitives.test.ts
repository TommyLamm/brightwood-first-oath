import { describe, expect, it } from 'vitest';
import type { Telegraph } from '../contracts/types.js';
import {
  combatLabelY,
  combatLabelYAboveHud,
  combatLabelYBelowHud,
  DAMAGE_NUMBER_LIFETIME_MS,
  damageNumberGeometry,
  floatingTextYBelowHud,
  formatDamageNumber,
  isDamageNumberEvent,
  monsterHealthBarGeometry,
  monsterLabelY,
  telegraphCueGeometry,
  trainingLabelY,
} from './combat-primitives.js';
import { bodyOverlapsTelegraph } from '../domain/combat/telegraph.js';

describe('renderer combat primitives', () => {
  it('stacks name and health blocks above overlapping labels and warnings', () => {
    const label = { x: 80, y: 100, width: 70, height: 28 };
    expect(combatLabelY(label, [{ ...label, x: 158 }])).toBe(100);
    expect(combatLabelY(label, [label])).toBe(68);
    const warning = { x: 120, y: 65, width: 18, height: 20 };
    expect(combatLabelY(label, [label, warning])).toBe(33);
    expect(combatLabelY(label, [warning, label])).toBe(33);
  });

  it('places an ordinary monster label below the right HUD when there is room', () => {
    const view = { x: 200, y: 100, width: 640, height: 360 };
    const hud = { x: .5, y: 0, width: .5, height: .58 };
    const label = { x: 740, y: 300, width: 60, height: 20 };
    const belowHud = monsterLabelY(label, [], view, 350, hud);
    expect(belowHud).toBeCloseTo(312.8);
    expect(monsterLabelY({ ...label, x: 420 }, [], view, 350, hud)).toBe(300);
    expect(monsterLabelY(label, [], view, 325, hud)).toBe(300);
    expect(monsterLabelY(label, [{ x: 740, y: belowHud + 22, width: 20, height: 16 }], view, 350, hud)).toBe(300);
    expect(monsterLabelY(label, [label], view, 350)).toBe(276);
  });

  it('raises a covered name above the profile while avoiding another label', () => {
    const view = { x: 0, y: 0, width: 640, height: 360 };
    const profile = { x: 12 / 640, y: 179 / 360, width: 270 / 640, height: 88 / 360 };
    const label = { x: 132, y: 204, width: 90, height: 14 };
    expect(combatLabelYAboveHud(label, [], view, profile)).toBeCloseTo(161);
    expect(combatLabelYAboveHud(label, [{ ...label, y: 156 }], view, profile)).toBeCloseTo(138);
    expect(combatLabelYAboveHud({ ...label, x: 300 }, [], view, profile)).toBe(204);
  });

  it('raises a monster name and HP bar above the profile and keeps clear labels in place', () => {
    const view = { x: 0, y: 0, width: 640, height: 360 };
    const profile = { x: 12 / 640, y: 179 / 360, width: 270 / 640, height: 88 / 360 };
    const label = { x: 270, y: 230, width: 50, height: 18 };
    expect(monsterLabelY(label, [], view, 280, undefined, profile)).toBeCloseTo(157);
    expect(monsterLabelY({ ...label, x: 283 }, [], view, 280, undefined, profile)).toBe(230);

    const rightHud = { x: .49, y: 0, width: .51, height: .54 };
    expect(monsterLabelY(label, [], view, 280, rightHud, profile)).toBeCloseTo(157);
  });

  it('keeps a rising number and its full path below the tracker', () => {
    const view = { x: 0, y: 0, width: 640, height: 360 };
    const hud = { x: .5, y: 0, width: .5, height: .5 };
    const hit = { x: 420, y: 192, width: 40, height: 20 };
    expect(floatingTextYBelowHud(hit, [], view, hud)).toBe(220);
    expect(floatingTextYBelowHud(hit, [{ ...hit, y: 190 }], view, hud)).toBe(250);
    expect(floatingTextYBelowHud({ ...hit, y: 240 }, [], view, hud)).toBe(240);
    expect(floatingTextYBelowHud({ ...hit, x: 250 }, [], view, hud)).toBe(192);
    expect(floatingTextYBelowHud(hit, [], view, { ...hud, height: .86 })).toBe(192);
  });

  it('moves a covered static label below the tracker and nearby labels', () => {
    const view = { x: 0, y: 0, width: 640, height: 360 };
    const hud = { x: .5, y: 0, width: .5, height: .5 };
    const coin = { x: 420, y: 175, width: 26, height: 12 };
    expect(combatLabelYBelowHud(coin, [], view, hud)).toBe(184);
    expect(combatLabelYBelowHud(coin, [{ ...coin, y: 188 }], view, hud)).toBe(204);
    expect(combatLabelYBelowHud({ ...coin, y: 185 }, [], view, hud)).toBe(185);
  });

  it('stacks training labels that would share the same row below the HUD', () => {
    const view = { x: 0, y: 0, width: 640, height: 360 };
    const hud = { x: .5, y: .18, width: .5, height: .52 };
    const label = { x: 390, y: 220, width: 78, height: 16 };
    const firstY = trainingLabelY(label, [], view, hud);
    const next = { ...label, x: 440, y: 200 };
    const secondY = trainingLabelY(next, [{ ...label, y: firstY }], view, hud);

    expect(firstY).toBeCloseTo(256);
    expect(secondY).toBeCloseTo(firstY + label.height + 4);
    expect(trainingLabelY({ ...next, x: 510 }, [{ ...label, y: firstY }], view, hud)).toBeCloseTo(firstY);
    const tallerHud = { ...hud, height: .74 };
    expect(trainingLabelY(next, [{ ...label, y: 340 }], view, tallerHud)).toBeCloseTo(44.8);
  });

  it('anchors ordinary and boss HP bars above their displayed bodies and clamps HP ratio', () => {
    expect(monsterHealthBarGeometry({ x: 100, y: 300 }, 25, 100, 96, 96, false)).toEqual({
      x: 52,
      y: 194,
      width: 96,
      height: 6,
      fillX: 53,
      fillY: 195,
      fillWidth: 23.5,
      fillHeight: 4,
      ratio: 0.25,
    });

    const bossBar = monsterHealthBarGeometry({ x: 500, y: 300 }, 7000, 6000, 56, 80, true);
    expect(bossBar).toMatchObject({ x: 430, y: 206, width: 140, height: 8, ratio: 1, fillWidth: 138 });
    expect(monsterHealthBarGeometry({ x: 0, y: 0 }, -1, 0, 20, 20, false).ratio).toBe(0);
  });

  it('uses telegraph resolve time and AI windup to advance a timed boss warning', () => {
    const telegraph: Telegraph = {
      id: 'guardian:telegraph:1000',
      sourceId: 'guardian-entity',
      kind: 'rect',
      rect: { x: 200, y: 140, width: 80, height: 100 },
      resolveAtMs: 1500,
    };

    expect(telegraphCueGeometry(telegraph, 1250, 1000, true)).toMatchObject({
      remainingMs: 250,
      progress: 0.5,
      progressWidth: 40,
      borderWidth: 3,
    });
    expect(telegraphCueGeometry(telegraph, 1250, undefined, true)?.progressWidth).toBeNull();
    expect(telegraphCueGeometry({ ...telegraph, startedAtMs: 1000 }, 1250, undefined, false)?.progressWidth).toBe(40);
    expect(telegraphCueGeometry(telegraph, 1500, 1000, true)).toBeNull();
  });

  it('floats and fades damage labels on snapshot time, including monster-hit events', () => {
    const middle = damageNumberGeometry({ x: 20, y: 100 }, 1000, 1450);
    expect(middle).toEqual({ x: 20, y: 62, alpha: 1, scale: 1 });
    expect(damageNumberGeometry({ x: 20, y: 100 }, 1000, 1000)?.scale).toBeGreaterThan(1);
    expect(damageNumberGeometry({ x: 20, y: 100 }, 1000, 1000 - 1)).toBeNull();
    expect(damageNumberGeometry({ x: 20, y: 100 }, 1000, 1000 + DAMAGE_NUMBER_LIFETIME_MS)).toBeNull();
    expect(isDamageNumberEvent('damage')).toBe(true);
    expect(isDamageNumberEvent('hit')).toBe(true);
    expect(isDamageNumberEvent('levelup')).toBe(false);
    expect(formatDamageNumber(23.6)).toBe('24');
    expect(formatDamageNumber(undefined)).toBe('命中');
  });

  it('warns only while the hero’s body intersects the marked attack area', () => {
    const rect = { x: 80, y: 550, width: 40, height: 20 };
    const body = { width: 24, height: 44 };
    expect(bodyOverlapsTelegraph({ x: 115, y: 600 }, body, rect)).toBe(true);
    expect(bodyOverlapsTelegraph({ x: 132, y: 600 }, body, rect)).toBe(false);
    expect(bodyOverlapsTelegraph({ x: 100, y: 550 }, body, rect)).toBe(false);
    expect(bodyOverlapsTelegraph({ x: 100, y: 614 }, body, rect)).toBe(false);
  });
});
