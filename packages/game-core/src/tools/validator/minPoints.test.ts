import { describe, expect, it } from 'vitest';
import { computeMinPointsForSquares } from './minPoints.js';

describe('computeMinPointsForSquares', () => {
  it('returns 0 for non-positive squares', () => {
    expect(computeMinPointsForSquares(0, 5, 5)).toBe(0);
    expect(computeMinPointsForSquares(-1, 5, 5)).toBe(0);
  });

  it('returns base theoretical minimums for 1, 2, and 3 squares', () => {
    expect(computeMinPointsForSquares(1, 5, 5)).toBe(4);
    expect(computeMinPointsForSquares(2, 5, 5)).toBe(6);
    expect(computeMinPointsForSquares(3, 5, 5)).toBe(8);
  });

  it('computes minimum points on 3x3 or larger grids for 4+ squares', () => {
    expect(computeMinPointsForSquares(4, 5, 5)).toBe(9);
    expect(computeMinPointsForSquares(5, 5, 5)).toBe(9);
    expect(computeMinPointsForSquares(6, 5, 5)).toBe(11);
    expect(computeMinPointsForSquares(7, 3, 3)).toBe(13);
  });

  it('computes minimum points on 2-row grids (linear alignment)', () => {
    expect(computeMinPointsForSquares(4, 2, 5)).toBe(10);
    expect(computeMinPointsForSquares(5, 6, 2)).toBe(12);
  });
});
