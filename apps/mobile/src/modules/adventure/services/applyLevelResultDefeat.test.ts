import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '@fourandsquare/game-core';
import { parseLevelConfig } from '@fourandsquare/game-core';
import { defaultEconomyData, type EconomyData } from '../../economy/index.js';
import { applyLevelResult, resolveDefeatReason } from './applyLevelResult.js';

describe('applyLevelResult defeat & reason resolution', () => {
  const dummyConfig: LevelConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    coup2: 6,
    coup3: 4,
    totalPoint: 1,
  });

  const baseEconomy: EconomyData = {
    ...defaultEconomyData,
  };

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

  it('returns lockRequired defeat reason on Level 35 style lock puzzles', () => {
    const lockPuzzleConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      coups: 1,
      victoryCondition: 'noConcede',
      bonusPolicy: { allowed: ['hint', 'lock'], gifted: { lock: 2 } },
    });
    const res = applyLevelResult({
      attemptId: 'att-l35',
      levelNumber: 35,
      levelConfig: lockPuzzleConfig,
      consumesLife: true,
      movesCount: 1,
      isVictory: false,
      endResult: { isGameOver: true, isVictory: false, reason: 'opponentScored' },
      previousEconomy: baseEconomy,
      nowMs: 2000000,
      processedAttempts: new Set(),
    });
    expect(res.defeatReason).toBe('lockRequired');
  });
});
