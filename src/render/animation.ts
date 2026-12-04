import type { AssetAnimation } from '../contracts/asset-manifest.js';
import type { MovementState, MonsterMode, PlayerJob } from '../contracts/types.js';
import type { RulesCatalog, SkillDef } from '../contracts/definitions.js';
import type { HeroAnchorPose } from '../contracts/hero-anchors.js';
import type { VisualEvent } from '../contracts/ports.js';

export type HeroAnimationState = HeroAnchorPose;

type MovementAnimationState = Pick<MovementState, 'mode' | 'velocity' | 'knockbackUntilMs'>;

export function selectHeroAnimation(
  movement: MovementAnimationState,
  hp: number,
  nowMs: number,
  hasAttack: boolean,
  requestedAnimationKey = 'idle',
): HeroAnimationState {
  if (movement.mode === 'dead' || hp <= 0) return 'dead';
  if (movement.knockbackUntilMs > nowMs) return 'hurt';
  if (hasAttack) return 'attack';
  if (movement.mode === 'climbing') return 'climb';
  if (movement.mode === 'airborne') return 'jump';
  if (requestedAnimationKey === 'buff') return 'buff';
  return Math.abs(movement.velocity.x) > 0.1 ? 'walk' : 'idle';
}

export function selectMonsterAnimation(
  monster: {
    monsterId: string;
    mode: MonsterMode;
    movement: MovementAnimationState;
    pendingSkillId?: string | null;
  },
  nowMs: number,
  hasAttack: boolean,
): string {
  if (monster.mode === 'dead' || monster.movement.mode === 'dead') return `${monster.monsterId}:dead`;
  if (monster.movement.knockbackUntilMs > nowMs) return `${monster.monsterId}:hurt`;
  if (monster.mode === 'phase-transition') return `${monster.monsterId}:idle`;
  if (hasAttack || monster.mode === 'windup') {
    const attackAnimation = monster.monsterId === 'ruins-bell-keeper'
      && monster.pendingSkillId === 'ruins-bell-sweep'
      ? 'attack-sweep'
      : 'attack';
    return `${monster.monsterId}:${attackAnimation}`;
  }
  if (
    monster.mode === 'patrol'
    || monster.mode === 'chase'
    || Math.abs(monster.movement.velocity.x) > 0.1
  ) {
    return `${monster.monsterId}:walk`;
  }
  return `${monster.monsterId}:idle`;
}

export function skillAnimationDuration(
  skill: Pick<SkillDef, 'windupMs' | 'activeMs' | 'recoveryMs'> | undefined,
): number {
  return skill ? skill.windupMs + skill.activeMs + skill.recoveryMs : 1;
}

export function pickAnimationFrame(
  animation: Pick<AssetAnimation, 'frames' | 'frameMs' | 'loop'> | undefined,
  nowMs: number,
  startedAtMs?: number,
  totalDurationMs?: number,
): number {
  if (!animation || animation.frames.length === 0) return 0;
  if (totalDurationMs !== undefined && totalDurationMs > 0 && startedAtMs !== undefined) {
    const progress = Math.max(0, Math.min(0.999999, (nowMs - startedAtMs) / totalDurationMs));
    return animation.frames[Math.min(animation.frames.length - 1, Math.floor(progress * animation.frames.length))] ?? 0;
  }
  const duration = animation.frameMs.reduce((sum, value) => sum + value, 0);
  if (duration <= 0) return animation.frames.at(-1) ?? 0;
  if (animation.loop) {
    let elapsed = ((nowMs % duration) + duration) % duration;
    for (let index = 0; index < animation.frames.length; index += 1) {
      if (elapsed < animation.frameMs[index]!) return animation.frames[index]!;
      elapsed -= animation.frameMs[index]!;
    }
  } else {
    let elapsed = Math.max(0, startedAtMs === undefined ? nowMs : nowMs - startedAtMs);
    for (let index = 0; index < animation.frames.length; index += 1) {
      if (elapsed < animation.frameMs[index]!) return animation.frames[index]!;
      elapsed -= animation.frameMs[index]!;
    }
  }
  return animation.frames.at(-1) ?? 0;
}

/** Starts a skill VFX at the hit window and preserves the VFX's authored frame tempo. */
export function pickSkillEffectFrame(
  animation: Pick<AssetAnimation, 'frames' | 'frameMs' | 'loop'> | undefined,
  nowMs: number,
  attackStartedAtMs: number,
  windupMs: number,
): number | null {
  if (!animation || animation.frames.length === 0) return null;
  const effectStartedAtMs = attackStartedAtMs + windupMs;
  const effectDurationMs = animation.frameMs.reduce((sum, value) => sum + value, 0);
  if (nowMs < effectStartedAtMs || nowMs >= effectStartedAtMs + effectDurationMs) return null;
  return pickAnimationFrame(animation, nowMs, effectStartedAtMs);
}

export function claimVisualEventPlayback(eventId: string, playedEventIds: Set<string>): boolean {
  if (playedEventIds.has(eventId)) return false;
  playedEventIds.add(eventId);
  return true;
}

/**
 * Forgets played ids that left the snapshot. Safe because entity ids are never reused
 * and gameplay never re-adds an effect it already dropped; ids still in the snapshot are kept
 * so they cannot replay.
 */
export function prunePlayedVisualEventIds(
  playedEventIds: Set<string>,
  currentEvents: readonly Pick<VisualEvent, 'id'>[],
): void {
  // Runs every frame. Current events are normally all played by now, so equal sizes mean nothing left;
  // an unplayed event only delays pruning, and the set still stays no larger than the snapshot.
  if (playedEventIds.size <= currentEvents.length) return;
  const current = new Set(currentEvents.map(({ id }) => id));
  for (const id of playedEventIds) if (!current.has(id)) playedEventIds.delete(id);
}

/** Resolves only canonical event effects; callers may supply a content-defined override. */
const HIT_EFFECT = 'vfx:hit';
const LEVEL_UP_EFFECT = 'vfx:levelup';

export function combatEffectImageKeys(skills: RulesCatalog['skills'], job?: PlayerJob, canLevelUp = true): Set<string> {
  const keys = new Set<string>([HIT_EFFECT]);
  if (canLevelUp) keys.add(LEVEL_UP_EFFECT);
  for (const skill of Object.values(skills)) {
    if (skill.effectKey && (!job || skill.requiredJob === job || skill.requiredJob === 'any' || skill.requiredJob === 'enemy')) {
      keys.add(skill.effectKey);
    }
  }
  return keys;
}

export function visualEventEffectKey(
  event: Pick<VisualEvent, 'kind' | 'key'>,
  guardEffectKey: string | null | undefined,
): string | undefined {
  if (event.key) return event.key;
  if (event.kind === 'damage' || event.kind === 'hit') return HIT_EFFECT;
  if (event.kind === 'levelup') return LEVEL_UP_EFFECT;
  if (event.kind === 'buff') return guardEffectKey ?? undefined;
  return undefined;
}
