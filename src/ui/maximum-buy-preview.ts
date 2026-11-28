import { previewBuy, type TradePreview, type TradePreviewInput } from './trade-preview.js';

/**
 * Select the largest affordable, valid stack quantity without applying the purchase.
 * The domain remains the source of truth for gold and bag capacity.
 */
export function previewMaximumBuy(input: Omit<TradePreviewInput, 'quantity'>): TradePreview {
  const oneItemPreview = previewBuy({ ...input, quantity: 1 });
  if (oneItemPreview.disabled) return oneItemPreview;

  const item = input.rules.items[input.itemId];
  if (item === undefined || item.stackLimit <= 1) return oneItemPreview;

  // If a quantity fits, every smaller quantity also fits the same wallet and bag.
  let best = oneItemPreview;
  let upper = 99;
  while (best.quantity < upper) {
    const quantity = Math.ceil((best.quantity + upper) / 2);
    const candidate = previewBuy({ ...input, quantity });
    if (candidate.disabled) upper = quantity - 1;
    else best = candidate;
  }
  return best;
}
