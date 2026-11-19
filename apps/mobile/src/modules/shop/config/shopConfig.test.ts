import { describe, it, expect } from 'vitest';
import { getShopItemsByCategory, SHOP_CATALOG } from './shopConfig.js';

describe('shopConfig catalog', () => {
  it('contains exactly 12 items conforming to schema', () => {
    expect(SHOP_CATALOG).toHaveLength(12);
  });

  it('validates single bonus items and prices from specifications', () => {
    const bonuses = getShopItemsByCategory('bonuses');
    expect(bonuses).toHaveLength(5);
    const priceMap = Object.fromEntries(bonuses.map((b) => [b.bonusId, b.cost]));
    expect(priceMap).toEqual({
      hint: 40,
      undo: 50,
      hourglass: 50,
      lock: 70,
      replay: 90,
    });
  });

  it('validates pack items with 15% discount applied', () => {
    const packs = getShopItemsByCategory('packs');
    expect(packs).toHaveLength(5);
    const packPrices = Object.fromEntries(packs.map((p) => [p.bonusId, p.cost]));
    expect(packPrices).toEqual({
      hint: 102,
      undo: 127,
      hourglass: 127,
      lock: 178,
      replay: 229,
    });
    for (const pack of packs) {
      expect(pack.count).toBe(3);
      expect(pack.discountPercent).toBe(15);
    }
  });

  it('validates lives items prices', () => {
    const lives = getShopItemsByCategory('lives');
    expect(lives).toHaveLength(2);
    const singleLife = lives.find((l) => l.type === 'single_life');
    const fullLives = lives.find((l) => l.type === 'full_lives');
    expect(singleLife?.cost).toBe(80);
    expect(singleLife?.count).toBe(1);
    expect(fullLives?.cost).toBe(200);
    expect(fullLives?.count).toBe(5);
  });
});
