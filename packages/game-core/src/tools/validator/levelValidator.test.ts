import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { validateLevel } from './levelValidator.js';

describe('Level Validator Rules', () => {
  describe('Rule (a): Theoretical minimum points for N squares', () => {
    it('accepts when moves threshold is >= theoretical minimum', () => {
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        totalPoint: 2,
        victoryCondition: 'targetScore',
        stars: { metric: 'moves', two: 8, three: 6 },
      });
      const res = validateLevel(config);
      expect(res.valid).toBe(true);
      expect(res.issues.filter((i) => i.rule === 'minPoints')).toHaveLength(0);
    });

    it('rejects when stars.three is lower than theoretical minimum moves', () => {
      // 3 squares on 5x5 requires at minimum 8 points.
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        totalPoint: 3,
        victoryCondition: 'targetScore',
        stars: { metric: 'moves', two: 8, three: 6 },
      });
      const res = validateLevel(config);
      expect(res.valid).toBe(false);
      expect(res.issues.some((i) => i.rule === 'minPoints')).toBe(true);
    });
  });

  describe('Rule (b): Moves ceiling must be strictly less than max possible player moves', () => {
    it('accepts moves ceiling strictly less than max player moves on grid', () => {
      // 5x5 grid (25 cells) vs AI -> max player turns is ceil(25 / 2) = 13.
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        only: false,
        iaLevel: 2,
        coups: 10,
      });
      const res = validateLevel(config);
      expect(res.valid).toBe(true);
    });

    it('rejects moves ceiling equal to or greater than max player moves on grid', () => {
      // 7x7 grid (49 cells) vs AI -> max player turns is ceil(49 / 2) = 25.
      const config: LevelConfig = parseLevelConfig({
        nbRow: 7,
        nbCol: 7,
        only: false,
        iaLevel: 2,
        coups: 25,
      });
      const res = validateLevel(config);
      expect(res.valid).toBe(false);
      expect(res.issues.some((i) => i.rule === 'movesCeiling')).toBe(true);
    });
  });

  describe('Rule (c): Level with only: false must have explicit iaLevel', () => {
    it('accepts vs-AI level with explicit iaLevel', () => {
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        only: false,
        iaLevel: 2,
      });
      const res = validateLevel(config, { rawConfig: { iaLevel: 2 } });
      expect(res.valid).toBe(true);
    });

    it('rejects vs-AI level missing explicit iaLevel in configuration', () => {
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        only: false,
      });
      const res = validateLevel(config, { rawConfig: {} });
      expect(res.valid).toBe(false);
      expect(res.issues.some((i) => i.rule === 'iaLevel')).toBe(true);
    });
  });

  describe('Rule (d): Seconds thresholds must be coherent with totalTime', () => {
    it('accepts seconds thresholds within totalTime with three < two', () => {
      const config: LevelConfig = parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        totalTime: 60,
        stars: { metric: 'seconds', two: 40, three: 25 },
      });
      const res = validateLevel(config);
      expect(res.valid).toBe(true);
    });

    it('rejects when two threshold exceeds totalTime or when totalTime is 0', () => {
      const cfgExceeds = {
        nbRow: 5,
        nbCol: 5,
        totalTime: 30,
        stars: { metric: 'seconds', two: 45, three: 20 },
      } as LevelConfig;
      expect(validateLevel(cfgExceeds).valid).toBe(false);

      const cfgZero = {
        nbRow: 5,
        nbCol: 5,
        totalTime: 0,
        stars: { metric: 'seconds', two: 20, three: 10 },
      } as LevelConfig;
      expect(validateLevel(cfgZero).issues.some((i) => i.rule === 'secondsCoherence')).toBe(true);
    });

    it('rejects sprint level with totalTime measuring stars in moves', () => {
      const cfg = {
        nbRow: 5,
        nbCol: 5,
        totalTime: 60,
        stars: { metric: 'moves', two: 10, three: 5 },
      } as LevelConfig;
      expect(validateLevel(cfg).issues.some((i) => i.rule === 'secondsCoherence')).toBe(true);
    });

    it('validates starOrdering rule for moves and margin', () => {
      const margin = {
        nbRow: 5,
        nbCol: 5,
        stars: { metric: 'margin', two: 4, three: 2 },
      } as LevelConfig;
      expect(validateLevel(margin).issues.some((i) => i.rule === 'starOrdering')).toBe(true);

      const moves = {
        nbRow: 5,
        nbCol: 5,
        stars: { metric: 'moves', two: 4, three: 6 },
      } as LevelConfig;
      expect(validateLevel(moves).issues.some((i) => i.rule === 'starOrdering')).toBe(true);
    });

    it('rejects when coups ceiling is below minimum moves required', () => {
      const cfg = { nbRow: 5, nbCol: 5, totalPoint: 2, coups: 4 } as LevelConfig;
      expect(validateLevel(cfg).issues.some((i) => i.rule === 'minPoints')).toBe(true);
    });
  });
});
