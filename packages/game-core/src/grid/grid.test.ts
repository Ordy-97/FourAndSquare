import { describe, expect, it } from 'vitest';
import {
  createGrid,
  createPoint,
  getCell,
  isCellFree,
  isPointInBounds,
  pointsEqual,
  pointToKey,
  setCell,
} from './index.js';

describe('grid module', () => {
  it('creates grid with inactive dots and pre-placed points', () => {
    const inactive = [createPoint(1, 1)];
    const preList = [{ point: createPoint(0, 0), player: 'player1' as const }];
    const grid = createGrid(4, 4, inactive, preList);

    expect(getCell(grid, createPoint(0, 0))).toBe('player1');
    expect(getCell(grid, createPoint(1, 1))).toBe('inactive');
    expect(getCell(grid, createPoint(2, 2))).toBe('empty');
    expect(isCellFree(grid, createPoint(2, 2))).toBe(true);
    expect(isCellFree(grid, createPoint(1, 1))).toBe(false);
  });

  it('updates cell immutably', () => {
    const grid = createGrid(3, 3);
    const target = createPoint(1, 1);
    const updated = setCell(grid, target, 'player2');

    expect(getCell(grid, target)).toBe('empty');
    expect(getCell(updated, target)).toBe('player2');
    expect(Object.isFrozen(updated.cells)).toBe(true);
  });

  it('checks point bounds and equality', () => {
    const p1 = createPoint(2, 3);
    const p2 = createPoint(2, 3);
    const p3 = createPoint(0, 0);

    expect(pointsEqual(p1, p2)).toBe(true);
    expect(pointsEqual(p1, p3)).toBe(false);
    expect(pointToKey(p1)).toBe('2,3');
    expect(isPointInBounds(p1, 5, 5)).toBe(true);
    expect(isPointInBounds(createPoint(-1, 0), 5, 5)).toBe(false);
    expect(isPointInBounds(createPoint(5, 2), 5, 5)).toBe(false);
  });

  it('returns inactive for out of bounds cells', () => {
    const grid = createGrid(2, 2);
    expect(getCell(grid, createPoint(5, 5))).toBe('inactive');
  });
});
