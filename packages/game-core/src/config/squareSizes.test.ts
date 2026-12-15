import { describe, expect, it } from 'vitest';
import { MAX_GRID_COLS, MAX_GRID_ROWS, TODO_SPEC_TILTED_SQUARE_SIZES } from './constants.js';
import { parseLevelConfig } from './levelConfig.js';
import { getSquareBasePoints, isSquareSizeAllowed } from './squareSizes.js';

describe('Lot 5 — squareSizes & rectangular grid Zod validation', () => {
  it('accepts valid rectangular grids up to 10x9 and squareSizes settings', () => {
    const cfg = parseLevelConfig({
      nbRow: MAX_GRID_ROWS,
      nbCol: MAX_GRID_COLS,
      squareSizes: { min: 2, max: 4, points: { 2: 2, 3: 4 } },
    });
    expect(cfg.nbRow).toBe(10);
    expect(cfg.nbCol).toBe(9);
    expect(isSquareSizeAllowed(1, cfg.squareSizes)).toBe(false);
    expect(isSquareSizeAllowed(2, cfg.squareSizes)).toBe(true);
    expect(isSquareSizeAllowed(5, cfg.squareSizes)).toBe(false);
    expect(getSquareBasePoints(1, cfg.squareSizes)).toBe(1);
    expect(getSquareBasePoints(2, cfg.squareSizes)).toBe(2);
    expect(getSquareBasePoints(3, cfg.squareSizes)).toBe(4);
  });

  it('rejects landscape grids (nbRow < nbCol) and grids above 10x9 bounds', () => {
    expect(() => parseLevelConfig({ nbRow: 4, nbCol: 7 })).toThrow(/nbRow >= nbCol/);
    expect(() => parseLevelConfig({ nbRow: 11, nbCol: 6 })).toThrow(/<= 10/);
    expect(() => parseLevelConfig({ nbRow: 10, nbCol: 10 })).toThrow(/<= 9/);
  });

  it('rejects impossible squareSizes.min and tilted+squareSizes combinations', () => {
    expect(() => parseLevelConfig({ nbRow: 5, nbCol: 5, squareSizes: { min: 5 } })).toThrow(
      /largest possible/,
    );
    expect(() =>
      parseLevelConfig({
        nbRow: 6,
        nbCol: 6,
        allowTilted: true,
        squareSizes: { min: 2 },
      }),
    ).toThrow(new RegExp(TODO_SPEC_TILTED_SQUARE_SIZES));
  });
});
