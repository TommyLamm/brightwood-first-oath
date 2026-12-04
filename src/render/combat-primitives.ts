import type { Telegraph, Vec2 } from '../contracts/types.js';
import type { HudBounds, VisualEvent } from '../contracts/ports.js';
import { activeTelegraphRemainingMs } from '../domain/combat/telegraph.js';
import { labelYOutsideHud } from './geometry.js';

export const DAMAGE_NUMBER_LIFETIME_MS = 900;
const DAMAGE_NUMBER_RISE = 36;

export type HealthBarGeometry = {
  x: number;
  y: number;
  width: number;
  height: number;
  fillX: number;
  fillY: number;
  fillWidth: number;
  fillHeight: number;
  ratio: number;
};

export type TelegraphCueGeometry = {
  rect: Telegraph['rect'];
  remainingMs: number;
  progress: number | null;
  progressWidth: number | null;
  fillAlpha: number;
  borderAlpha: number;
  borderWidth: number;
};

export type DamageNumberGeometry = {
  x: number;
  y: number;
  alpha: number;
  scale: number;
};

export type CombatLabelBounds = Telegraph['rect'];

/** Separate overlapping labels while keeping them centered on their owners. */
export function combatLabelY(
  bounds: CombatLabelBounds, occupied: readonly CombatLabelBounds[], direction: 'above' | 'below' = 'above',
): number {
  const gap = 4;
  let y = bounds.y;
  for (;;) {
    const overlap = occupied.find((entry) => bounds.x < entry.x + entry.width + gap
      && bounds.x + bounds.width + gap > entry.x && y < entry.y + entry.height + gap
      && y + bounds.height + gap > entry.y);
    if (!overlap) return y;
    y = direction === 'above' ? overlap.y - bounds.height - gap : overlap.y + overlap.height + gap;
  }
}

export function trainingLabelY(
  bounds: CombatLabelBounds, occupied: readonly CombatLabelBounds[], viewport: HudBounds, rightHud?: HudBounds,
): number {
  const y = combatLabelY(bounds, occupied);
  if (!rightHud) return y;

  const label = { ...bounds, y };
  const belowHud = labelYOutsideHud(label, viewport, rightHud);
  if (belowHud === y) return y;
  const below = combatLabelY({ ...label, y: belowHud }, occupied, 'below');
  if (below + label.height <= viewport.y + viewport.height - 4) return below;

  const aboveHud = labelYOutsideHud(label, viewport, rightHud, 'above');
  const above = combatLabelY({ ...label, y: aboveHud }, occupied);
  return above >= viewport.y + 4 ? above : y;
}

export function combatLabelYAboveHud(
  bounds: CombatLabelBounds, occupied: readonly CombatLabelBounds[], viewport: HudBounds, hud?: HudBounds,
): number {
  if (!hud) return bounds.y;
  const y = labelYOutsideHud(bounds, viewport, hud, 'above');
  if (y === bounds.y) return y;
  const clearY = combatLabelY({ ...bounds, y }, occupied);
  return clearY >= viewport.y + 4 ? clearY : bounds.y;
}

export function combatLabelYBelowHud(
  bounds: CombatLabelBounds, occupied: readonly CombatLabelBounds[], viewport: HudBounds, hud: HudBounds,
): number {
  const belowHud = labelYOutsideHud(bounds, viewport, hud);
  if (belowHud === bounds.y) return bounds.y;
  const clearY = combatLabelY({ ...bounds, y: belowHud }, occupied, 'below');
  return clearY + bounds.height <= viewport.y + viewport.height - 4 ? clearY : bounds.y;
}

export function floatingTextYBelowHud(
  bounds: CombatLabelBounds, occupied: readonly CombatLabelBounds[], viewport: HudBounds, hud: HudBounds,
): number {
  const path = { ...bounds, y: bounds.y - DAMAGE_NUMBER_RISE, height: bounds.height + DAMAGE_NUMBER_RISE };
  return combatLabelYBelowHud(path, occupied, viewport, hud) + DAMAGE_NUMBER_RISE;
}

export function monsterLabelY(
  bounds: CombatLabelBounds,
  occupied: readonly CombatLabelBounds[],
  viewport: HudBounds,
  footY: number,
  rightHud?: HudBounds,
  profileHud?: HudBounds,
): number {
  const baseY = combatLabelY(bounds, occupied);
  const y = profileHud ? combatLabelYAboveHud({ ...bounds, y: baseY }, occupied, viewport, profileHud) : baseY;
  if (!rightHud) return y;
  const belowHud = labelYOutsideHud({ ...bounds, y }, viewport, rightHud);
  if (belowHud === y || belowHud + bounds.height > footY) return y;
  const below = { ...bounds, y: belowHud };
  if (profileHud && labelYOutsideHud(below, viewport, profileHud) !== belowHud) return y;
  return combatLabelY(below, occupied) === belowHud ? belowHud : y;
}

/** Places a procedural HP bar above an actor using its live snapshot HP and display size. */
export function monsterHealthBarGeometry(
  position: Vec2,
  hp: number,
  maxHp: number,
  actorWidth: number,
  actorHeight: number,
  isBoss: boolean,
): HealthBarGeometry {
  const minimumWidth = isBoss ? 140 : 40;
  const width = Math.max(minimumWidth, finitePositive(actorWidth));
  const height = isBoss ? 8 : 6;
  const ratio = Number.isFinite(hp) && Number.isFinite(maxHp) && maxHp > 0
    ? clamp(hp / maxHp)
    : 0;
  const x = position.x - width / 2;
  const y = position.y - finitePositive(actorHeight) - (isBoss ? 14 : 10);

  return {
    x,
    y,
    width,
    height,
    fillX: x + 1,
    fillY: y + 1,
    fillWidth: (width - 2) * ratio,
    fillHeight: height - 2,
    ratio,
  };
}

/** Uses the warning or AI windup start time to advance the warning meter. */
export function telegraphCueGeometry(
  telegraph: Telegraph,
  nowMs: number,
  windupStartedAtMs: number | undefined,
  isBoss: boolean,
): TelegraphCueGeometry | null {
  const remainingMs = activeTelegraphRemainingMs(telegraph, nowMs);
  if (remainingMs === null) return null;

  const startedAtMs = telegraph.startedAtMs ?? windupStartedAtMs;
  const validStartTime = typeof startedAtMs === 'number' && Number.isFinite(startedAtMs);
  const windupDurationMs = validStartTime
    ? telegraph.resolveAtMs - startedAtMs
    : 0;
  const progress = Number.isFinite(windupDurationMs) && windupDurationMs > 0
    && validStartTime
    ? clamp((nowMs - startedAtMs) / windupDurationMs)
    : null;

  return {
    rect: telegraph.rect,
    remainingMs,
    progress,
    progressWidth: progress === null ? null : Math.max(0, telegraph.rect.width) * progress,
    fillAlpha: (isBoss ? 0.2 : 0.14) + (isBoss ? 0.14 : 0.08) * (progress ?? 0),
    borderAlpha: 0.78 + 0.22 * (progress ?? 0),
    borderWidth: isBoss ? 3 : 2,
  };
}

/** Computes a damage label's world position and fade from the snapshot clock. */
export function damageNumberGeometry(
  position: Vec2,
  atMs: number,
  nowMs: number,
): DamageNumberGeometry | null {
  const ageMs = nowMs - atMs;
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs >= DAMAGE_NUMBER_LIFETIME_MS) return null;

  const progress = ageMs / DAMAGE_NUMBER_LIFETIME_MS;
  const fadeStart = 0.65;
  const alpha = progress <= fadeStart ? 1 : clamp((1 - progress) / (1 - fadeStart));
  const popProgress = Math.min(1, progress / 0.12);

  return {
    x: position.x,
    y: position.y - 20 - progress * DAMAGE_NUMBER_RISE,
    alpha,
    scale: 1 + (1 - popProgress) * 0.18,
  };
}

export function isDamageNumberEvent(kind: VisualEvent['kind']): kind is 'damage' | 'hit' {
  return kind === 'damage' || kind === 'hit';
}

export function formatDamageNumber(value: number | undefined): string {
  return value !== undefined && Number.isFinite(value) ? String(Math.round(value)) : '命中';
}

function finitePositive(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}
