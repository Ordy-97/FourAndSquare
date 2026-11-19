import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { solvePuzzle, validatePuzzle } from './solvePuzzle.js';

describe('Blocking Puzzle Solver (Level 4)', () => {
  const level4Config: LevelConfig = parseLevelConfig({
    nbRow: 4,
    nbCol: 4,
    only: false,
    iaLevel: 0,
    coups: 1,
    victoryCondition: 'noConcede',
    pointToHit: { row: 1, col: 1 },
    stars: { metric: 'moves', two: 2, three: 1 },
    preList: [
      { point: { row: 0, col: 0 }, player: 'player2' },
      { point: { row: 0, col: 1 }, player: 'player2' },
      { point: { row: 1, col: 0 }, player: 'player2' },
      { point: { row: 0, col: 3 }, player: 'player2' },
      { point: { row: 3, col: 2 }, player: 'player2' },
      { point: { row: 1, col: 2 }, player: 'player1' },
      { point: { row: 2, col: 1 }, player: 'player1' },
      { point: { row: 2, col: 3 }, player: 'player1' },
      { point: { row: 3, col: 1 }, player: 'player1' },
    ],
  });

  it('solves Level 4 as a blocking puzzle with unique solution at (1,1)', () => {
    const res = solvePuzzle(level4Config);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(1);
    expect(res.optimalCount).toBe(1);
    expect(res.optimalSolutions).toEqual([[{ row: 1, col: 1 }]]);
    expect(res.greedyMoves).toBe(2);
  });

  it('validates Level 4 through validatePuzzle', () => {
    const val = validatePuzzle(level4Config);
    expect(val.isValid).toBe(true);
    expect(val.reasons).toEqual([]);
    expect(val.optimum).toBe(1);
  });

  it('solves a double threat puzzle with 1 move and 1 lock bonus', () => {
    const doubleThreatConfig: LevelConfig = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: false,
      iaLevel: 0,
      coups: 1,
      victoryCondition: 'noConcede',
      bonusPolicy: { allowed: ['hint', 'lock'], gifted: { lock: 2 } },
      stars: { metric: 'moves', two: 2, three: 1 },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 2 }, player: 'player2' },
        { point: { row: 2, col: 0 }, player: 'player2' },
        { point: { row: 1, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 1 }, player: 'player2' },
      ],
    });

    const res = solvePuzzle(doubleThreatConfig);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(1);
    expect(res.greedyMoves).toBe(2);
    expect(res.optimalSolutions.length).toBeGreaterThan(0);
  });
});
