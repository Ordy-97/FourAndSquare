import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import type { RandomPort } from '@fourandsquare/game-core';
import { REWARDS_CONFIG, type TimedChestKind } from '../config/index.js';
import { rollChestContents } from './chestLoot.js';

function createSeededRandom(seed: number): RandomPort {
  let s = seed >>> 0;
  return {
    next(): number {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0x100000000;
    },
  };
}

describe('chestLoot', () => {
  it('always produces the same loot for a fixed seed', () => {
    const a = rollChestContents({
      kind: 'or',
      unlockedBonuses: ['hint', 'undo'],
      unownedRareFrameIds: ['frame_a'],
      random: createSeededRandom(42),
    });
    const b = rollChestContents({
      kind: 'or',
      unlockedBonuses: ['hint', 'undo'],
      unownedRareFrameIds: ['frame_a'],
      random: createSeededRandom(42),
    });
    expect(a).toEqual(b);
  });

  it('respects coin, bonus, life, and frame fallback bounds across arbitrary seeds', () => {
    const kinds: TimedChestKind[] = ['bois', 'argent', 'or'];
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1_000_000 }),
        fc.constantFrom(...kinds),
        (seed, kind) => {
          const rule = REWARDS_CONFIG.chests[kind];
          const res = rollChestContents({
            kind,
            unlockedBonuses: ['hint', 'lock'],
            unownedRareFrameIds: [],
            random: createSeededRandom(seed),
          });
          const baseCoins = res.coins - res.frameFallbackCoins;
          expect(baseCoins).toBeGreaterThanOrEqual(rule.minCoins);
          expect(baseCoins).toBeLessThanOrEqual(rule.maxCoins);
          const bonusTotal = Object.values(res.bonuses).reduce((sum, n) => sum + (n ?? 0), 0);
          if (rule.bonusChance === 1) {
            expect(bonusTotal).toBeGreaterThanOrEqual(rule.minBonuses);
            expect(bonusTotal).toBeLessThanOrEqual(rule.maxBonuses);
          } else {
            expect(bonusTotal).toBeLessThanOrEqual(rule.maxBonuses);
          }
          expect(res.lives).toBeLessThanOrEqual(rule.lifeChance > 0 ? 1 : 0);
          if (res.frameFallbackCoins > 0) {
            expect(res.frameFallbackCoins).toBe(rule.rareFrameFallbackCoins);
            expect(res.frameId).toBeNull();
          }
        },
      ),
      { numRuns: 150 },
    );
  });
});
