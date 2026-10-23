import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from './levelConfig.js';
import { createPoint } from '../grid/index.js';

describe('LevelConfig schema parsing', () => {
  it('parses minimal valid config and applies defaults', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
    });
    expect(config.nbRow).toBe(5);
    expect(config.nbCol).toBe(5);
    expect(config.only).toBe(false);
    expect(config.iaLevel).toBe(0);
    expect(config.mode).toBe('normal');
    expect(config.victoryCondition).toBe('maxSquares');
  });

  it('parses complete config with inactiveDots and preList', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      iaLevel: 3,
      mode: 'fat',
      victoryCondition: 'fat',
      coups: 20,
      totalPoint: 3,
      inactiveDots: [createPoint(1, 1)],
      pointToHit: createPoint(2, 2),
      preList: [{ point: createPoint(0, 0), player: 'player1' }],
      coup2: 15,
      coup3: 10,
    });
    expect(config.only).toBe(true);
    expect(config.inactiveDots).toHaveLength(1);
    expect(config.pointToHit?.row).toBe(2);
    expect(config.preList).toHaveLength(1);
  });

  it('rejects invalid configurations with clear errors', () => {
    expect(() => parseLevelConfig({ nbRow: 5 })).toThrow(/nbCol is required/);
    expect(() => parseLevelConfig({ nbCol: 5 })).toThrow(/nbRow is required/);
    expect(() => parseLevelConfig({ nbRow: 'bad', nbCol: 5 })).toThrow(/nbRow must be a number/);
    expect(() => parseLevelConfig({ nbRow: 5, nbCol: 'bad' })).toThrow(/nbCol must be a number/);
    expect(() => parseLevelConfig({ nbRow: -1, nbCol: 5 })).toThrow();
    expect(() => parseLevelConfig({ nbRow: 5, nbCol: 5, iaLevel: 10 })).toThrow();
  });

  it('accepts noConcede victory condition', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, victoryCondition: 'noConcede' });
    expect(config.victoryCondition).toBe('noConcede');
  });

  it('validates coups: rejects 0 and negative, accepts >= 1 or omitted', () => {
    expect(() => parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 0 })).toThrow(
      /coups must be at least 1/,
    );
    expect(() => parseLevelConfig({ nbRow: 4, nbCol: 4, coups: -1 })).toThrow();
    expect(parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 1 }).coups).toBe(1);
    expect(parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 5 }).coups).toBe(5);
    expect(parseLevelConfig({ nbRow: 4, nbCol: 4 }).coups).toBeUndefined();
  });
});
