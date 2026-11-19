import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../config/index.js';
import { parseLevelConfig } from '../config/index.js';
import { computeStars } from './computeStars.js';

const victoryResult = { isGameOver: true, isVictory: true };
const defeatResult = { isGameOver: true, isVictory: false };

describe('computeStars', () => {
  it('awards 0 stars on defeat regardless of performance', () => {
    const config: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      stars: { metric: 'moves', two: 10, three: 6 },
    });
    expect(computeStars(defeatResult, config, { movesUsed: 3 })).toBe(0);
    expect(computeStars(defeatResult, config, 3)).toBe(0);
  });

  it('awards 1 star if level has no stars criteria', () => {
    const config: LevelConfig = parseLevelConfig({ nbRow: 5, nbCol: 5 });
    expect(computeStars(victoryResult, config, { movesUsed: 2 })).toBe(1);
  });

  describe('moves metric', () => {
    const config: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      stars: { metric: 'moves', two: 10, three: 6 },
    });

    it('awards 3 stars when moves <= three', () => {
      expect(computeStars(victoryResult, config, { movesUsed: 6 })).toBe(3);
      expect(computeStars(victoryResult, config, 5)).toBe(3);
    });

    it('awards 2 stars when moves between three and two', () => {
      expect(computeStars(victoryResult, config, { movesUsed: 8 })).toBe(2);
      expect(computeStars(victoryResult, config, 10)).toBe(2);
    });

    it('awards 1 star when moves exceed two', () => {
      expect(computeStars(victoryResult, config, { movesUsed: 11 })).toBe(1);
    });
  });

  describe('seconds metric', () => {
    const config: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      totalTime: 60,
      stars: { metric: 'seconds', two: 35, three: 20 },
    });

    it('awards 3 stars when playerSeconds <= three', () => {
      expect(computeStars(victoryResult, config, { playerSeconds: 18 })).toBe(3);
      expect(computeStars(victoryResult, config, { playerSeconds: 20 })).toBe(3);
    });

    it('awards 2 stars when playerSeconds between three and two', () => {
      expect(computeStars(victoryResult, config, { playerSeconds: 28 })).toBe(2);
      expect(computeStars(victoryResult, config, { playerSeconds: 35 })).toBe(2);
    });

    it('awards 1 star when playerSeconds exceed two', () => {
      expect(computeStars(victoryResult, config, { playerSeconds: 40 })).toBe(1);
    });
  });

  describe('margin metric', () => {
    const config: LevelConfig = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'maxSquares',
      stars: { metric: 'margin', two: 3, three: 6 },
    });

    it('awards 3 stars when margin >= three', () => {
      expect(computeStars(victoryResult, config, { margin: 6 })).toBe(3);
      expect(computeStars(victoryResult, config, { margin: 8 })).toBe(3);
    });

    it('awards 2 stars when margin between two and three', () => {
      expect(computeStars(victoryResult, config, { margin: 3 })).toBe(2);
      expect(computeStars(victoryResult, config, { margin: 5 })).toBe(2);
    });

    it('awards 1 star when margin < two', () => {
      expect(computeStars(victoryResult, config, { margin: 2 })).toBe(1);
      expect(computeStars(victoryResult, config, { margin: 0 })).toBe(1);
      expect(computeStars(victoryResult, config, {})).toBe(1);
    });
  });

  it('handles empty context for moves and seconds defaults', () => {
    const movesCfg: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      stars: { metric: 'moves', two: 5, three: 2 },
    });
    const secCfg: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      stars: { metric: 'seconds', two: 30, three: 15 },
    });
    expect(computeStars(victoryResult, movesCfg, {})).toBe(3);
    expect(computeStars(victoryResult, secCfg, {})).toBe(3);
  });

  describe('starsRequireNoBonus rule', () => {
    const configWithRestriction: LevelConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      stars: { metric: 'moves', two: 10, three: 6 },
      bonusPolicy: {
        allowed: ['hint', 'undo'],
        starsRequireNoBonus: true,
      },
    });

    it('caps stars at 2 if bonus was used, even when achieving 3-star threshold', () => {
      const resultWithBonus = computeStars(victoryResult, configWithRestriction, {
        movesUsed: 4,
        bonusUsed: ['hint'],
      });
      expect(resultWithBonus).toBe(2);
    });

    it('awards 3 stars if no bonus was used', () => {
      const resultWithoutBonus = computeStars(victoryResult, configWithRestriction, {
        movesUsed: 4,
        bonusUsed: [],
      });
      expect(resultWithoutBonus).toBe(3);
    });

    it('still awards 1 star if performance was only 1-star worthy', () => {
      const resultOneStar = computeStars(victoryResult, configWithRestriction, {
        movesUsed: 12,
        bonusUsed: ['undo'],
      });
      expect(resultOneStar).toBe(1);
    });
  });
});
