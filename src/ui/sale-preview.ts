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

export type QuestCollectionLoss = Readonly<{
  questTitle: string;
  itemId: Id;
  remaining: number;
  required: number;
}>;

export type SalePreview = {
  quantity: number;
  total: number;
  disabled: boolean;
  /** Merchant refusal takes priority; otherwise this is the domain error message, or null. */
  reason: string | null;
  /** `NOT_AT_MERCHANT` is a UI precondition; sale failures come from the domain. */
  code: SalePreviewCode;
  questCollectionLosses: readonly QuestCollectionLoss[];
};

export function previewQuestCollectionLosses(
  playerAfterSale: PlayerProgress,
  questViews: readonly QuestView[] = [],
): readonly QuestCollectionLoss[] {
  const losses: QuestCollectionLoss[] = [];
  for (const quest of questViews) {
    if (quest.status !== 'active' && quest.status !== 'ready') continue;
    for (const { type, targetId, current, required } of quest.objectives) {
      if (type !== 'collect' || current === 0) continue;
      const remaining = countItem(playerAfterSale, targetId);
      if (remaining < Math.min(current, required)) {
        losses.push(Object.freeze({ questTitle: quest.title, itemId: targetId, remaining, required }));
      }
    }
  }
  return Object.freeze(losses);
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
      questCollectionLosses: [],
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
      questCollectionLosses: [],
    };
  }

  return {
    quantity: input.quantity, total, disabled: false, reason: null, code: null,
    questCollectionLosses: previewQuestCollectionLosses(result.value, input.questViews),
  };
}
