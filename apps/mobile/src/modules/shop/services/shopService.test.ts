import { describe, it, expect } from 'vitest';
import type { ShopItemConfig } from '../config/index.js';
import { SHOP_CATALOG } from '../config/index.js';
import {
  canAffordItem,
  getDisabledReasonKey,
  getItemInventoryCount,
  isPurchaseDisabled,
  toPurchaseInput,
} from './shopService.js';

describe('shopService', () => {
  const hintItem = (SHOP_CATALOG.find((i) => i.id === 'bonus_hint') ??
    SHOP_CATALOG[0]) as ShopItemConfig;
  const lifeItem = (SHOP_CATALOG.find((i) => i.id === 'life_single') ??
    SHOP_CATALOG[10]) as ShopItemConfig;
  const fullLivesItem = (SHOP_CATALOG.find((i) => i.id === 'life_full') ??
    SHOP_CATALOG[11]) as ShopItemConfig;

  it('checks affordability correctly', () => {
    expect(canAffordItem(50, 40)).toBe(true);
    expect(canAffordItem(40, 40)).toBe(true);
    expect(canAffordItem(39, 40)).toBe(false);
  });

  it('determines if purchase is disabled for bonuses', () => {
    expect(isPurchaseDisabled(hintItem, 100, 3)).toBe(false);
    expect(isPurchaseDisabled(hintItem, 20, 3)).toBe(true);
  });

  it('disables life purchase when lives are maxed (5)', () => {
    expect(isPurchaseDisabled(lifeItem, 100, 5)).toBe(true);
    expect(isPurchaseDisabled(lifeItem, 100, 4)).toBe(false);
    expect(isPurchaseDisabled(fullLivesItem, 300, 5)).toBe(true);
    expect(isPurchaseDisabled(fullLivesItem, 300, 2)).toBe(false);
  });

  it('provides appropriate disabled reason keys', () => {
    expect(getDisabledReasonKey(hintItem, 10, 3)).toBe('shop.insufficientFunds');
    expect(getDisabledReasonKey(hintItem, 100, 3)).toBeNull();
    expect(getDisabledReasonKey(lifeItem, 100, 5)).toBe('shop.maxLivesReached');
  });

  it('retrieves item inventory count for bonus items', () => {
    expect(getItemInventoryCount(hintItem, { hint: 4 })).toBe(4);
    expect(getItemInventoryCount(lifeItem, { hint: 4 })).toBeNull();
  });

  it('converts item to purchase input correctly', () => {
    const hintInput = toPurchaseInput(hintItem);
    expect(hintInput).toEqual({
      cost: 40,
      bonusId: 'hint',
      count: 1,
      livesGain: undefined,
      refillLives: undefined,
    });

    const fullLivesInput = toPurchaseInput(fullLivesItem);
    expect(fullLivesInput).toEqual({
      cost: 200,
      bonusId: undefined,
      count: 5,
      livesGain: undefined,
      refillLives: true,
    });
  });
});
