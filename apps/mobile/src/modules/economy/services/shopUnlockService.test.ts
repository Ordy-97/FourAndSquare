import { describe, it, expect } from 'vitest';
import { computeIsShopUnlocked } from './shopUnlockService.js';

describe('computeIsShopUnlocked', () => {
  it('returns true when shopUnlocked flag is true', () => {
    expect(computeIsShopUnlocked({ shopUnlocked: true })).toBe(true);
  });

  it('returns false when no levels are completed and shopUnlocked is false', () => {
    expect(computeIsShopUnlocked({ shopUnlocked: false, completedLevels: {} })).toBe(false);
  });

  it('returns false when only level 16 is completed with stars > 0', () => {
    expect(
      computeIsShopUnlocked({
        shopUnlocked: false,
        completedLevels: { '16': { stars: 3 } },
      }),
    ).toBe(false);
  });

  it('returns true when level 17 is completed with stars > 0', () => {
    expect(
      computeIsShopUnlocked({
        shopUnlocked: false,
        completedLevels: { '17': { stars: 2 } },
      }),
    ).toBe(true);
  });

  it('returns false when level 17 has 0 stars', () => {
    expect(
      computeIsShopUnlocked({
        shopUnlocked: false,
        completedLevels: { '17': { stars: 0 } },
      }),
    ).toBe(false);
  });

  it('returns true when any level >= 18 has stars > 0', () => {
    expect(
      computeIsShopUnlocked({
        shopUnlocked: false,
        completedLevels: { '18': { stars: 1 } },
      }),
    ).toBe(true);
  });
});
