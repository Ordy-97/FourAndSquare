import { describe, it, expect } from 'vitest';
import { getShopItemsByCategory } from '../config/index.js';
import { formatCoinsDisplay, getBonusBundleItems, isBestValueLife } from './shopDisplayService.js';

describe('shopDisplayService', () => {
  const bonuses = getShopItemsByCategory('bonuses');
  const packs = getShopItemsByCategory('packs');
  const lives = getShopItemsByCategory('lives');

  it('builds 5 x1 items with replay marked as featured', () => {
    const result = getBonusBundleItems(bonuses, packs, 'x1');
    expect(result).toHaveLength(5);
    expect(result.map((r) => r.item.id)).toEqual([
      'bonus_hint',
      'bonus_undo',
      'bonus_hourglass',
      'bonus_lock',
      'bonus_replay',
    ]);
    expect(result.filter((r) => r.isFeatured).map((r) => r.bonusId)).toEqual(['replay']);
  });

  it('switches to x3 pack items with computed savings', () => {
    const result = getBonusBundleItems(bonuses, packs, 'x3');
    expect(result).toHaveLength(5);
    expect(result[0]?.item.id).toBe('pack_hint_3');
    expect(result[0]?.item.cost).toBe(102);
    expect(result[0]?.unitPriceTotal).toBe(120);
    expect(result[0]?.savedAmount).toBe(18);
  });

  it('formats coin values with thousands spaces', () => {
    expect(formatCoinsDisplay(420)).toBe('420');
    expect(formatCoinsDisplay(1450)).toBe('1 450');
  });

  it('marks full_lives as best value only when lives <= 2', () => {
    const singleLife = lives.find((l) => l.type === 'single_life');
    const fullLives = lives.find((l) => l.type === 'full_lives');
    expect(singleLife && isBestValueLife(singleLife, 1)).toBe(false);
    expect(fullLives && isBestValueLife(fullLives, 2)).toBe(true);
    expect(fullLives && isBestValueLife(fullLives, 3)).toBe(false);
  });
});
