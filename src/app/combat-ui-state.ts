import type { ContentCatalog, PlayerJob, UiSnapshot } from '../contracts/index.js';
import { isArcherRetreatSkill } from '../contracts/archery.js';
import { effectiveJob, resolveSkillSlot } from '../content/rules/jobs.js';
import { attackLockUntil } from '../domain/combat/index.js';
import { canStartRetreat } from '../domain/combat/archer.js';
import { blinkDestination } from '../domain/combat/mage.js';
import { lungeDestination } from '../domain/combat/rogue.js';
import { attackStanceBlock, windingUpPlayerSkill, type GameplayState } from './gameplay.js';

export type CombatUiState = NonNullable<UiSnapshot['combatUi']>;

function blockedForwardSkill(
  gameplay: GameplayState, catalog: ContentCatalog, nowMs: number, job: PlayerJob,
): CombatUiState['blockedForwardSkillId'] {
  if (job !== 'mage' && job !== 'rogue') return;
  const { player, location, quests } = gameplay.saveData;
  const skillId = resolveSkillSlot(player, job === 'mage' ? 3 : 2);
  if (skillId !== 'mage-blink' && skillId !== 'rogue-shadow-lunge') return;
  const skill = catalog.rules.skills[skillId];
  const map = catalog.world.maps[location.mapId];
  if (!map || !skill || !player.skillRanks[skillId] || player.mp < skill.mpCost
    || (gameplay.combat.cooldowns[gameplay.playerEntityId]?.[skillId] ?? 0) > nowMs) return;

  const claimed = new Set(Object.keys(quests).filter((id) => quests[id]?.status === 'claimed'));
  const options = { stopAtFirstLanding: true };
  const landing = job === 'mage'
    ? blinkDestination(gameplay.movement, map, catalog.rules.movement, nowMs, claimed, undefined, options)
    : lungeDestination(gameplay.movement, map, catalog.rules.movement, nowMs, claimed, options);
  if (!landing) return skillId;
}

/** Derives read-only combat hints from the current runtime gameplay state. */
export function deriveCombatUiState(
  gameplay: GameplayState | null,
  catalog: ContentCatalog,
  nowMs: number,
): CombatUiState {
  if (!gameplay) return { actionLockUntilMs: 0, bufferedSkillId: null, stanceBlock: null };

  const actionLockUntilMs = attackLockUntil(gameplay.combat, gameplay.playerEntityId, catalog.rules, nowMs);

  const bufferedAttack = gameplay.bufferedAttack;
  const bufferedSkillId = gameplay.saveData.player.hp > 0
    && bufferedAttack
    && bufferedAttack.expiresAtMs >= nowMs
    ? bufferedAttack.skillId
    : null;

  const job = effectiveJob(gameplay.saveData.player);
  const windingUp = actionLockUntilMs > nowMs ? windingUpPlayerSkill(gameplay, catalog.rules, nowMs) : undefined;
  const interrupted = gameplay.interruptedSkill;
  const stanceBlock = attackStanceBlock(job, gameplay.movement, nowMs);
  const retreatMap = !stanceBlock && job === 'archer' && isArcherRetreatSkill(resolveSkillSlot(gameplay.saveData.player, 3))
    ? catalog.world.maps[gameplay.saveData.location.mapId] : undefined;
  const retreatBlocked = retreatMap && !canStartRetreat(gameplay.movement, retreatMap, catalog.rules.movement, nowMs);
  const blockedForwardSkillId = !stanceBlock && actionLockUntilMs <= nowMs
    ? blockedForwardSkill(gameplay, catalog, nowMs, job) : undefined;
  return {
    actionLockUntilMs, bufferedSkillId, stanceBlock,
    ...(retreatBlocked ? { archerRetreatBlock: gameplay.movement.mode === 'grounded' ? 'no-space' : 'airborne' } : {}),
    ...(blockedForwardSkillId ? { blockedForwardSkillId } : {}),
    ...(windingUp ? { windingUpSkillId: windingUp.skillId } : {}),
    ...(interrupted && interrupted.expiresAtMs > nowMs && gameplay.saveData.player.hp > 0
      ? { interruptedSkillId: interrupted.skillId } : {}),
  };
}
