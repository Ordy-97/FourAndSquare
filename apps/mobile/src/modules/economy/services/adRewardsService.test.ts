import { describe, expect, it } from 'vitest';
import { MAX_LIVES, REWARDS_CONFIG } from '../config/index.js';
import { defaultEconomyData } from '../model/index.js';
import {
  doubleChestCoins,
  doubleVictoryCoins,
  grantAdLife,
  refundDefeatLife,
} from './adRewardsService.js';

describe('adRewardsService (pure functions)', () => {
  describe('grantAdLife', () => {
    it('adds 1 life without exceeding MAX_LIVES and clears timestamp when full', () => {
      const base = { ...defaultEconomyData, lives: 3, lastLifeLostTimestamp: 12345 };
      const r1 = grantAdLife(base);
      expect(r1.granted).toBe(true);
      expect(r1.livesAdded).toBe(1);
      expect(r1.state.lives).toBe(4);
      expect(r1.state.lastLifeLostTimestamp).toBe(12345);

      const r2 = grantAdLife(r1.state);
      expect(r2.granted).toBe(true);
      expect(r2.livesAdded).toBe(1);
      expect(r2.state.lives).toBe(MAX_LIVES);
      expect(r2.state.lastLifeLostTimestamp).toBeNull();

      const r3 = grantAdLife(r2.state);
      expect(r3.granted).toBe(false);
      expect(r3.livesAdded).toBe(0);
      expect(r3.state.lives).toBe(MAX_LIVES);
      expect(r3.state.lastLifeLostTimestamp).toBeNull();
    });
  });

  describe('refundDefeatLife', () => {
    it('refunds defeat life once per resultId and clears timestamp when reaching MAX_LIVES', () => {
      const base = { ...defaultEconomyData, lives: 4, lastLifeLostTimestamp: 9999 };
      const first = refundDefeatLife(base, 'defeat-1');
      expect(first.refunded).toBe(true);
      expect(first.alreadyClaimed).toBe(false);
      expect(first.livesAdded).toBe(1);
      expect(first.state.lives).toBe(5);
      expect(first.state.lastLifeLostTimestamp).toBeNull();
      expect(first.state.adRewardsClaimed.defeatLifeRefundIds).toEqual(['defeat-1']);

      const duplicate = refundDefeatLife(first.state, 'defeat-1');
      expect(duplicate.refunded).toBe(false);
      expect(duplicate.alreadyClaimed).toBe(true);
      expect(duplicate.livesAdded).toBe(0);
      expect(duplicate.state.lives).toBe(5);
    });

    it('rejects empty resultId and does not claim when already full', () => {
      const empty = refundDefeatLife({ ...defaultEconomyData, lives: 3 }, '   ');
      expect(empty.refunded).toBe(false);
      expect(empty.alreadyClaimed).toBe(false);

      const full = refundDefeatLife({ ...defaultEconomyData, lives: MAX_LIVES }, 'defeat-full');
      expect(full.refunded).toBe(false);
      expect(full.alreadyClaimed).toBe(false);
      expect(full.state.adRewardsClaimed.defeatLifeRefundIds).toEqual([]);
    });
  });

  describe('doubleVictoryCoins', () => {
    it('credits exact rewardService coins for normal, peak, boss, and replay victories once per resultId', () => {
      const base = { ...defaultEconomyData, coins: 100 };

      const peak = doubleVictoryCoins(base, 'vic-peak', {
        level: { pacing: 'peak' },
        stars: 3,
        isFirstClear: true,
      });
      expect(peak.coinsAdded).toBe(68);
      expect(peak.alreadyClaimed).toBe(false);
      expect(peak.state.coins).toBe(168);

      const peakDup = doubleVictoryCoins(peak.state, 'vic-peak', {
        level: { pacing: 'peak' },
        stars: 3,
        isFirstClear: true,
      });
      expect(peakDup.coinsAdded).toBe(0);
      expect(peakDup.alreadyClaimed).toBe(true);
      expect(peakDup.state.coins).toBe(168);

      const boss = doubleVictoryCoins(peak.state, 'vic-boss', {
        level: { pacing: 'boss' },
        stars: 3,
        isFirstClear: true,
      });
      expect(boss.coinsAdded).toBe(90);
      expect(boss.state.coins).toBe(258);

      const replay = doubleVictoryCoins(boss.state, 'vic-replay', {
        level: { pacing: 'boss' },
        stars: 3,
        isFirstClear: false,
      });
      expect(replay.coinsAdded).toBe(22);
      expect(replay.state.coins).toBe(280);
    });

    it('returns 0 without claiming when victory yields 0 coins', () => {
      const res = doubleVictoryCoins(defaultEconomyData, 'vic-zero', {
        level: {},
        stars: 0,
        isFirstClear: true,
      });
      expect(res.coinsAdded).toBe(0);
      expect(res.alreadyClaimed).toBe(false);
      expect(res.state.adRewardsClaimed.doubledVictoryIds).toEqual([]);
    });

    it('uses explicit coinsEarned when provided and stays idempotent', () => {
      const base = { ...defaultEconomyData, coins: 200 };
      const first = doubleVictoryCoins(base, 'vic-explicit', {
        level: {},
        stars: 3,
        isFirstClear: true,
        coinsEarned: 100,
      });
      expect(first.coinsAdded).toBe(100);
      expect(first.alreadyClaimed).toBe(false);
      expect(first.state.coins).toBe(300);

      const second = doubleVictoryCoins(first.state, 'vic-explicit', {
        level: {},
        stars: 3,
        isFirstClear: true,
        coinsEarned: 100,
      });
      expect(second.coinsAdded).toBe(0);
      expect(second.alreadyClaimed).toBe(true);
      expect(second.state.coins).toBe(300);
    });
  });

  describe('doubleChestCoins', () => {
    it('credits REWARDS_CONFIG.chapterChest.coins once per chapter', () => {
      const base = { ...defaultEconomyData, coins: 50 };
      const first = doubleChestCoins(base, 2);
      expect(first.coinsAdded).toBe(REWARDS_CONFIG.chapterChest.coins);
      expect(first.alreadyClaimed).toBe(false);
      expect(first.state.coins).toBe(50 + REWARDS_CONFIG.chapterChest.coins);
      expect(first.state.adRewardsClaimed.doubledChestChapters).toEqual([2]);

      const duplicate = doubleChestCoins(first.state, 2);
      expect(duplicate.coinsAdded).toBe(0);
      expect(duplicate.alreadyClaimed).toBe(true);
      expect(duplicate.state.coins).toBe(50 + REWARDS_CONFIG.chapterChest.coins);

      const invalid = doubleChestCoins(first.state, 0);
      expect(invalid.coinsAdded).toBe(0);
      expect(invalid.alreadyClaimed).toBe(false);
    });
  });
});
