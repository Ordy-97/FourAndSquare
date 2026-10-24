import { describe, expect, it } from 'vitest';
import { parseLevelConfig, starCriteriaSchema } from './levelConfig.js';
import { createPoint } from '../grid/index.js';

describe('LevelConfig schema parsing', () => {
  it('parses minimal valid config and applies defaults', () => {
    const config = parseLevelConfig({ nbRow: 5, nbCol: 5 });
    expect(config.nbRow).toBe(5);
    expect(config.nbCol).toBe(5);
    expect(config.only).toBe(false);
    expect(config.iaLevel).toBe(0);
    expect(config.aiStyle).toBe('balanced');
    expect(config.mode).toBe('normal');
    expect(config.victoryCondition).toBe('maxSquares');
  });

  it('parses complete config with inactiveDots, preList, and stars', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      iaLevel: 3,
      aiStyle: 'racer',
      mode: 'fat',
      victoryCondition: 'fat',
      coups: 20,
      totalPoint: 3,
      inactiveDots: [createPoint(1, 1)],
      pointToHit: createPoint(2, 2),
      preList: [{ point: createPoint(0, 0), player: 'player1' }],
      stars: { metric: 'moves', two: 15, three: 10 },
    });
    expect(config.only).toBe(true);
    expect(config.aiStyle).toBe('racer');
    expect(config.stars?.metric).toBe('moves');
    expect(config.stars?.three).toBe(10);
  });

  it('rejects invalid configurations with clear errors', () => {
    expect(() => parseLevelConfig({ nbRow: 5 })).toThrow(/nbCol is required/);
    expect(() => parseLevelConfig({ nbCol: 5 })).toThrow(/nbRow is required/);
    expect(() => parseLevelConfig({ nbRow: 'bad', nbCol: 5 })).toThrow(/nbRow must be a number/);
    expect(() => parseLevelConfig({ nbRow: 5, nbCol: 'bad' })).toThrow(/nbCol must be a number/);
    expect(() => parseLevelConfig({ nbRow: -1, nbCol: 5 })).toThrow();
    expect(() => parseLevelConfig({ nbRow: 5, nbCol: 5, iaLevel: 10 })).toThrow();
  });

  it('validates coups: rejects 0 and negative, accepts >= 1 or omitted', () => {
    expect(() => parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 0 })).toThrow(
      /coups must be at least 1/,
    );
    expect(() => parseLevelConfig({ nbRow: 4, nbCol: 4, coups: -1 })).toThrow();
    expect(parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 1 }).coups).toBe(1);
    expect(parseLevelConfig({ nbRow: 4, nbCol: 4 }).coups).toBeUndefined();
  });

  describe('starCriteriaSchema rejections', () => {
    it('rejects moves metric when three >= two', () => {
      expect(() => starCriteriaSchema.parse({ metric: 'moves', two: 6, three: 6 })).toThrow();
      expect(() => starCriteriaSchema.parse({ metric: 'moves', two: 6, three: 8 })).toThrow();
      expect(starCriteriaSchema.parse({ metric: 'moves', two: 6, three: 4 })).toEqual({
        metric: 'moves',
        two: 6,
        three: 4,
      });
    });

    it('rejects seconds metric when three >= two', () => {
      expect(() => starCriteriaSchema.parse({ metric: 'seconds', two: 30, three: 30 })).toThrow();
      expect(() => starCriteriaSchema.parse({ metric: 'seconds', two: 30, three: 35 })).toThrow();
      expect(starCriteriaSchema.parse({ metric: 'seconds', two: 30, three: 20 })).toEqual({
        metric: 'seconds',
        two: 30,
        three: 20,
      });
    });

    it('rejects margin metric when three <= two', () => {
      expect(() => starCriteriaSchema.parse({ metric: 'margin', two: 4, three: 4 })).toThrow();
      expect(() => starCriteriaSchema.parse({ metric: 'margin', two: 4, three: 2 })).toThrow();
      expect(starCriteriaSchema.parse({ metric: 'margin', two: 3, three: 6 })).toEqual({
        metric: 'margin',
        two: 3,
        three: 6,
      });
    });
  });
});
