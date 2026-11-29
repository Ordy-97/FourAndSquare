import { describe, expect, it } from 'vitest';
import { defaultBonusInventory, defaultEconomyData } from '../model/index.js';
import {
  claimAttemptReward,
  claimChapterChest,
  computeLevelReward,
  consumeBonus,
  grantBonus,
  purchase,
} from './rewardService.js';

describe('rewardService', () => {
  describe('computeLevelReward', () => {
    it('returns zero when stars <= 0', () => {
      expect(computeLevelReward({}, 0, true)).toBe(0);
      expect(computeLevelReward({}, -1, true)).toBe(0);
    });

    it('calculates standard rewards for first clear (20, 30, 45 coins)', () => {
      expect(computeLevelReward({}, 1, true)).toBe(20);
      expect(computeLevelReward({}, 2, true)).toBe(30);
      expect(computeLevelReward({}, 3, true)).toBe(45);
    });

    it('applies peak pacing multiplier (1.5x)', () => {
      expect(computeLevelReward({ pacing: 'peak' }, 1, true)).toBe(30);
      expect(computeLevelReward({ pacing: 'peak' }, 2, true)).toBe(45);
      expect(computeLevelReward({ pacing: 'peak' }, 3, true)).toBe(68);
    });

    it('applies boss pacing multiplier (2.0x)', () => {
      expect(computeLevelReward({ pacing: 'boss' }, 1, true)).toBe(40);
      expect(computeLevelReward({ pacing: 'boss' }, 2, true)).toBe(60);
      expect(computeLevelReward({ pacing: 'boss' }, 3, true)).toBe(90);
    });

    it('applies replay ratio (25%) on subsequent clears', () => {
      expect(computeLevelReward({}, 1, false)).toBe(5);
      expect(computeLevelReward({}, 2, false)).toBe(7);
      expect(computeLevelReward({}, 3, false)).toBe(11);
      expect(computeLevelReward({ pacing: 'boss' }, 3, false)).toBe(22);
    });
  });

  describe('claimAttemptReward', () => {
    it('claims reward once and is idempotent for identical attemptId', () => {
      const initial = { ...defaultEconomyData, coins: 100 };
      const attempt1 = claimAttemptReward(initial, {
        attemptId: 'attempt-123',
        level: {},
        stars: 3,
        isFirstClear: true,
      });

      expect(attempt1.alreadyClaimed).toBe(false);
      expect(attempt1.rewardCoins).toBe(45);
      expect(attempt1.state.coins).toBe(145);
      expect(attempt1.state.claimedAttemptIds).toContain('attempt-123');

      // Duplicate claim with same attemptId
      const attemptDuplicate = claimAttemptReward(attempt1.state, {
        attemptId: 'attempt-123',
        level: {},
        stars: 3,
        isFirstClear: true,
      });
      expect(attemptDuplicate.alreadyClaimed).toBe(true);
      expect(attemptDuplicate.rewardCoins).toBe(0);
      expect(attemptDuplicate.state.coins).toBe(145);
    });
  });

  describe('grantBonus & consumeBonus', () => {
    it('grants bonuses without mutating input', () => {
      const inv1 = defaultBonusInventory;
      const inv2 = grantBonus(inv1, 'hint', 2);
      expect(inv1.hint).toBe(0);
      expect(inv2.hint).toBe(2);

      const inv3 = grantBonus(inv2, 'undo', 1);
      expect(inv3.hint).toBe(2);
      expect(inv3.undo).toBe(1);

      // Non-positive count has no effect
      expect(grantBonus(inv3, 'hint', 0)).toBe(inv3);
    });

    it('consumes bonus if stock is sufficient and never becomes negative', () => {
      const inv = { ...defaultBonusInventory, hint: 2 };
      const res1 = consumeBonus(inv, 'hint', 1);
      expect(res1.success).toBe(true);
      expect(res1.inventory.hint).toBe(1);

      const res2 = consumeBonus(res1.inventory, 'hint', 1);
      expect(res2.success).toBe(true);
      expect(res2.inventory.hint).toBe(0);

      // Insufficient stock
      const res3 = consumeBonus(res2.inventory, 'hint', 1);
      expect(res3.success).toBe(false);
      expect(res3.inventory.hint).toBe(0);
    });
  });

  describe('purchase', () => {
    it('atomically deducts coins and credits bonus on sufficient balance', () => {
      const wallet = { coins: 100 };
      const inv = defaultBonusInventory;
      const res = purchase(wallet, inv, { cost: 40, bonusId: 'hint', count: 1 });

      expect(res.success).toBe(true);
      expect(res.coins).toBe(60);
      expect(res.inventory.hint).toBe(1);
    });

    it('refuses purchase on insufficient coins', () => {
      const wallet = { coins: 30 };
      const inv = defaultBonusInventory;
      const res = purchase(wallet, inv, { cost: 40, bonusId: 'hint', count: 1 });

      expect(res.success).toBe(false);
      expect(res.coins).toBe(30);
      expect(res.inventory.hint).toBe(0);
    });
  });

  describe('claimChapterChest', () => {
    it('refuses claim if chapter stars are below threshold (24 stars)', () => {
      const state = defaultEconomyData;
      const res = claimChapterChest(state, 1, 23);
      expect(res.success).toBe(false);
      expect(res.rewardedCoins).toBe(0);
      expect(res.rewardedBonus).toBeNull();
    });

    it('grants 150 coins + chapter bonus at 24 stars and prevents duplicate claims', () => {
      const state = { ...defaultEconomyData, coins: 50 };
      const res1 = claimChapterChest(state, 1, 24);

      expect(res1.success).toBe(true);
      expect(res1.rewardedCoins).toBe(150);
      expect(res1.rewardedBonus).toBe('hint');
      expect(res1.state.coins).toBe(200);
      expect(res1.state.bonusInventory.hint).toBe(1);
      expect(res1.state.claimedChests).toContain(1);

      // Second attempt is refused
      const res2 = claimChapterChest(res1.state, 1, 28);
      expect(res2.success).toBe(false);
      expect(res2.state.coins).toBe(200);
    });
  });
});
