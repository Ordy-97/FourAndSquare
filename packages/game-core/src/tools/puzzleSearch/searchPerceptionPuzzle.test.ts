import { describe, expect, it } from 'vitest';
import { searchPerceptionPuzzle } from './searchPerceptionPuzzle.js';

describe('searchPerceptionPuzzle', () => {
  it('generates Level 21 perception puzzle with fixed seed 3 satisfying all constraints', () => {
    const result = searchPerceptionPuzzle(3);
    expect(result.seed).toBe(3);
    expect(result.largeSquareSize).toBeGreaterThanOrEqual(3);
    expect(result.completionPoints).toHaveLength(2);
    expect(result.decoyPoints.length).toBeGreaterThanOrEqual(4);
    expect(result.config.totalPoint).toBe(2);
    expect(result.config.coups).toBe(4);
    expect(result.config.stars?.three).toBe(2);
    expect(result.config.stars?.two).toBe(3);
  });

  it('throws an error if given an invalid seed that does not satisfy constraints', () => {
    expect(() => searchPerceptionPuzzle(1)).toThrow();
  });
});
