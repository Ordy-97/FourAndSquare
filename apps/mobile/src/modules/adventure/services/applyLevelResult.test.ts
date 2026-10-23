import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '@fourandsquare/game-core';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { EconomyData } from '../../economy/index.js';
import { applyLevelResult, resolveDefeatReason } from './applyLevelResult.js';

describe('applyLevelResult pure service', () => {
  const dummyConfig: LevelConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    coup2: 6,
    coup3: 4,
    totalPoint: 1,
  });

  const baseEconomy: EconomyData = {
    xp: 0,
    coins: 0,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: {},
    winStreak: 0,
    arenaUnlockSeen: false,
  };

  it('rewards XP, 100 coins, stars and increments winStreak on first victory', () => {
    const res = applyLevelResult({
      attemptId: 'att-1',
      levelNumber: 1,
      levelConfig: dummyConfig,
      consumesLife: false,
      movesCount: 4,
      isVictory: true,
      previousEconomy: baseEconomy,
      nowMs: 1000000,
      processedAttempts: new Set(),
    });

    expect(res.isDuplicate).toBe(false);
    expect(res.isVictory).toBe(true);
    expect(res.starsEarned).toBe(3);
    expect(res.isFirstWin).toBe(true);
    expect(res.xpGained).toBe(10);
    expect(res.coinsGained).toBe(100);
    expect(res.lifeLost).toBe(false);
    expect(res.nextEconomy.xp).toBe(10);
    expect(res.nextEconomy.coins).toBe(100);
    expect(res.nextEconomy.completedLevels['1']?.stars).toBe(3);
    expect(res.nextEconomy.winStreak).toBe(1);
  });

  it('preserves best stars and does not re-award XP or coins on replay victory', () => {
    const econWithLevel1: EconomyData = {
      ...baseEconomy,
      xp: 10,
      coins: 100,
      completedLevels: { '1': { stars: 1 } },
      winStreak: 1,
    };

    const res = applyLevelResult({
      attemptId: 'att-2',
      levelNumber: 1,
      levelConfig: dummyConfig,
      consumesLife: false,
      movesCount: 4, // 3 stars
      isVictory: true,
      previousEconomy: econWithLevel1,
      nowMs: 1000000,
      processedAttempts: new Set(),
    });

    expect(res.isFirstWin).toBe(false);
    expect(res.xpGained).toBe(0);
    expect(res.coinsGained).toBe(0);
    expect(res.starsEarned).toBe(3);
    expect(res.bestStars).toBe(3);
    expect(res.nextEconomy.completedLevels['1']?.stars).toBe(3);
    expect(res.nextEconomy.xp).toBe(10);
    expect(res.nextEconomy.coins).toBe(100);
    expect(res.nextEconomy.winStreak).toBe(2);
  });

  it('resets winStreak to 0 and loses 1 life on defeat when consumesLife is true', () => {
    const econWithStreak: EconomyData = {
      ...baseEconomy,
      lives: 5,
      winStreak: 3,
    };

    const res = applyLevelResult({
      attemptId: 'att-3',
      levelNumber: 6,
      levelConfig: dummyConfig,
      consumesLife: true,
      movesCount: 10,
      isVictory: false,
      endResult: { isGameOver: true, isVictory: false, reason: 'movesExhausted' },
      previousEconomy: econWithStreak,
      nowMs: 2000000,
      processedAttempts: new Set(),
    });

    expect(res.isVictory).toBe(false);
    expect(res.defeatReason).toBe('movesExceeded');
    expect(res.lifeLost).toBe(true);
    expect(res.nextEconomy.lives).toBe(4);
    expect(res.nextEconomy.winStreak).toBe(0);
    expect(res.nextEconomy.lastLifeLostTimestamp).toBe(2000000);
  });

  it('resets winStreak to 0 without losing life when consumesLife is false', () => {
    const econWithStreak: EconomyData = {
      ...baseEconomy,
      lives: 3,
      winStreak: 2,
    };

    const res = applyLevelResult({
      attemptId: 'att-4',
      levelNumber: 3,
      levelConfig: dummyConfig,
      consumesLife: false,
      movesCount: 5,
      isVictory: false,
      defeatReason: 'opponentWon',
      previousEconomy: econWithStreak,
      nowMs: 2000000,
      processedAttempts: new Set(),
    });

    expect(res.isVictory).toBe(false);
    expect(res.defeatReason).toBe('opponentWon');
    expect(res.lifeLost).toBe(false);
    expect(res.nextEconomy.lives).toBe(3);
    expect(res.nextEconomy.winStreak).toBe(0);
  });

  it('is idempotent: ignores duplicate attemptId and does not apply rewards twice', () => {
    const processed = new Set(['att-already-processed']);
    const res = applyLevelResult({
      attemptId: 'att-already-processed',
      levelNumber: 1,
      levelConfig: dummyConfig,
      consumesLife: false,
      movesCount: 4,
      isVictory: true,
      previousEconomy: baseEconomy,
      nowMs: 1000000,
      processedAttempts: processed,
    });

    expect(res.isDuplicate).toBe(true);
    expect(res.xpGained).toBe(0);
    expect(res.coinsGained).toBe(0);
    expect(res.nextEconomy).toBe(baseEconomy);
  });

  it('correctly resolves defeat reasons including surrender and limits', () => {
    expect(resolveDefeatReason(true)).toBe('surrender');
    expect(resolveDefeatReason(false, { isGameOver: true, reason: 'movesExhausted' })).toBe(
      'movesExceeded',
    );
    expect(resolveDefeatReason(false, { isGameOver: true, reason: 'timeExhausted' })).toBe(
      'timeExceeded',
    );
    expect(resolveDefeatReason(false, { isGameOver: true, reason: 'opponentScored' })).toBe(
      'opponentWon',
    );
  });
});
