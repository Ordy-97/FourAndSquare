import type { BonusId } from '@fourandsquare/game-core';
import type { PurchaseItemInput } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';

export function canAffordItem(walletCoins: number, itemCost: number): boolean {
  return walletCoins >= itemCost && itemCost >= 0;
}

export function isPurchaseDisabled(
  item: ShopItemConfig,
  walletCoins: number,
  currentLives: number,
): boolean {
  if (!canAffordItem(walletCoins, item.cost)) return true;
  if (item.type === 'single_life' || item.type === 'full_lives') {
    return currentLives >= 5;
  }
  return false;
}

export function getDisabledReasonKey(
  item: ShopItemConfig,
  walletCoins: number,
  currentLives: number,
): string | null {
  if (walletCoins < item.cost) return 'shop.insufficientFunds';
  if ((item.type === 'single_life' || item.type === 'full_lives') && currentLives >= 5) {
    return 'shop.maxLivesReached';
  }
  return null;
}

export function getItemInventoryCount(
  item: ShopItemConfig,
  inventory: Partial<Record<BonusId, number>>,
): number | null {
  if (!item.bonusId) return null;
  return inventory[item.bonusId] ?? 0;
}

export function toPurchaseInput(item: ShopItemConfig): PurchaseItemInput {
  return {
    cost: item.cost,
    bonusId: item.bonusId,
    count: item.count,
    livesGain: item.type === 'single_life' ? item.count : undefined,
    refillLives: item.type === 'full_lives' ? true : undefined,
  };
}
