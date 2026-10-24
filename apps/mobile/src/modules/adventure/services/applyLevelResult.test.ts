import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '@fourandsquare/game-core';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { EconomyData } from '../../economy/index.js';
import { applyLevelResult } from './applyLevelResult.js';

describe('applyLevelResult pure service victory & idempotency', () => {
  const dummyConfig: LevelConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    stars: { metric: 'moves', two: 6, three: 4 },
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
});
