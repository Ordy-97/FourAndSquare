import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../config/index.js';
import type { GameEndResult } from '../endgame/index.js';
import { computeStars } from './computeStars.js';

describe('computeStars rating', () => {
  const config = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    coup2: 10,
    coup3: 6,
  });

  const victoryResult: GameEndResult = {
    isGameOver: true,
    isVictory: true,
    winner: 'player1',
    reason: 'targetScoreReached',
  };

  const defeatResult: GameEndResult = {
    isGameOver: true,
    isVictory: false,
    winner: 'player2',
    reason: 'targetScoreReached',
  };

  it('awards 0 stars on defeat', () => {
    expect(computeStars(defeatResult, config, 4)).toBe(0);
  });

  it('awards 3 stars at exact coup3 threshold and below', () => {
    expect(computeStars(victoryResult, config, 4)).toBe(3);
    expect(computeStars(victoryResult, config, 6)).toBe(3);
  });

  it('awards 2 stars between coup3 and coup2 thresholds', () => {
    expect(computeStars(victoryResult, config, 7)).toBe(2);
    expect(computeStars(victoryResult, config, 10)).toBe(2);
  });

  it('awards 1 star when moves exceed coup2 threshold', () => {
    expect(computeStars(victoryResult, config, 11)).toBe(1);
    expect(computeStars(victoryResult, config, 20)).toBe(1);
  });

  it('awards 1 star on victory when thresholds are 0', () => {
    const unconstrained = parseLevelConfig({ nbRow: 4, nbCol: 4 });
    expect(computeStars(victoryResult, unconstrained, 15)).toBe(1);
  });

  it('evaluates stars based on playerSquares when victoryCondition is maxSquares', () => {
    const maxSqConfig = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'maxSquares',
      coups: 25,
      coup2: 2,
      coup3: 3,
    });
    // Victory with 1 square -> 1 star
    expect(computeStars(victoryResult, maxSqConfig, 25, 1)).toBe(1);
    // Victory with 2 squares -> 2 stars
    expect(computeStars(victoryResult, maxSqConfig, 25, 2)).toBe(2);
    // Victory with 3 squares -> 3 stars
    expect(computeStars(victoryResult, maxSqConfig, 25, 3)).toBe(3);
    // Victory with 4 squares -> 3 stars
    expect(computeStars(victoryResult, maxSqConfig, 25, 4)).toBe(3);
    // Defeat -> 0 stars
    expect(computeStars(defeatResult, maxSqConfig, 25, 3)).toBe(0);
  });
});
