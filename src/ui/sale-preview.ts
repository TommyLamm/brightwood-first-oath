import type { ErrorCode, Id, PlayerProgress, QuestView, RulesCatalog } from '../contracts/index.js';
import { applyProgressAction, countItem } from '../domain/progression/index.js';

export type SalePreviewCode = ErrorCode | 'NOT_AT_MERCHANT' | null;

export type SalePreviewInput = {
  player: PlayerProgress;
  rules: RulesCatalog;
  bagIndex: number;
  /** Callers provide an integer quantity from 1 through the current stack quantity. */
  quantity: number;
  atMerchant: boolean;
  questViews?: readonly QuestView[];
};

export type QuestSaleImpact = Readonly<{
  questTitle: string;
  itemId: Id;
} & ({ type: 'collect'; remaining: number; required: number } | { type: 'equip' })>;

export type SalePreview = {
  quantity: number;
  total: number;
  disabled: boolean;
  /** Merchant refusal takes priority; otherwise this is the domain error message, or null. */
  reason: string | null;
  /** `NOT_AT_MERCHANT` is a UI precondition; sale failures come from the domain. */
  code: SalePreviewCode;
  questSaleImpacts: readonly QuestSaleImpact[];
};

export function previewQuestSaleImpacts(
  playerBeforeSale: PlayerProgress,
  playerAfterSale: PlayerProgress,
  questViews: readonly QuestView[] = [],
): readonly QuestSaleImpact[] {
  const impacts: QuestSaleImpact[] = [];
  for (const quest of questViews) {
    const accepted = quest.status === 'active' || quest.status === 'ready';
    if (!accepted && quest.status !== 'available') continue;
    for (const { type, targetId, current, required } of quest.objectives) {
      if (type !== 'collect' && type !== 'equip') continue;
      const remaining = countItem(playerAfterSale, targetId);
      if (type === 'collect' && accepted && remaining < Math.min(current, required)) {
        impacts.push(Object.freeze({ type, questTitle: quest.title, itemId: targetId, remaining, required }));
      } else if (type === 'equip' && current < required && remaining === 0 && countItem(playerBeforeSale, targetId) > 0) {
        impacts.push(Object.freeze({ type, questTitle: quest.title, itemId: targetId }));
      }
    }
  }
  return Object.freeze(impacts);
}

/**
 * Read-only preview for selling one bag stack. The domain result's player is deliberately
 * discarded so previewing never commits a sale.
 */
export function previewSale(input: SalePreviewInput): SalePreview {
  const hasValidIndex = Number.isSafeInteger(input.bagIndex)
    && input.bagIndex >= 0
    && input.bagIndex < input.player.bag.length;
  const stack = hasValidIndex ? input.player.bag[input.bagIndex] : undefined;
  const item = stack === undefined ? undefined : input.rules.items[stack.itemId];
  const total = item === undefined ? 0 : item.sellPrice * input.quantity;

  if (!input.atMerchant) {
    return {
      quantity: input.quantity,
      total,
      disabled: true,
      reason: '需在商人互動中出售',
      code: 'NOT_AT_MERCHANT',
      questSaleImpacts: [],
    };
  }

  const result = applyProgressAction(
    input.player,
    { type: 'sell', bagIndex: input.bagIndex, quantity: input.quantity },
    input.rules,
  );
  if (!result.ok) {
    return {
      quantity: input.quantity,
      total,
      disabled: true,
      reason: result.message,
      code: result.code,
      questSaleImpacts: [],
    };
  }

  return {
    quantity: input.quantity, total, disabled: false, reason: null, code: null,
    questSaleImpacts: previewQuestSaleImpacts(input.player, result.value, input.questViews),
  };
}
