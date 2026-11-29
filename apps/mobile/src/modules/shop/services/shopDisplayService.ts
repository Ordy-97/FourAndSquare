import type { BonusId } from '@fourandsquare/game-core';
import type { ShopItemConfig } from '../config/index.js';

export type ShopBundleMode = 'x1' | 'x3';

export interface BonusBundleDisplayItem {
  readonly item: ShopItemConfig;
  readonly bonusId: BonusId;
  readonly unitPriceTotal: number;
  readonly savedAmount: number;
  readonly isFeatured: boolean;
}

export function getBonusBundleItems(
  bonuses: readonly ShopItemConfig[],
  packs: readonly ShopItemConfig[],
  mode: ShopBundleMode,
): readonly BonusBundleDisplayItem[] {
  return bonuses.flatMap((unitItem) => {
    const bonusId = unitItem.bonusId;
    if (!bonusId) return [];
    const packItem = packs.find((p) => p.bonusId === bonusId);
    const activeItem = mode === 'x3' && packItem ? packItem : unitItem;
    const unitPriceTotal = unitItem.cost * 3;
    const savedAmount = packItem ? Math.max(0, unitPriceTotal - packItem.cost) : 0;

    return [
      {
        item: activeItem,
        bonusId,
        unitPriceTotal,
        savedAmount,
        isFeatured: bonusId === 'replay',
      },
    ];
  });
}

export function formatCoinsDisplay(coins: number): string {
  return Math.max(0, Math.round(coins))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function isBestValueLife(item: ShopItemConfig, currentLives: number): boolean {
  return item.type === 'full_lives' && currentLives <= 2;
}
