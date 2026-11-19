import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { solvePuzzle, validatePuzzle } from './solvePuzzle.js';

describe('Puzzle Solver and Validator', () => {
  const referencePuzzleConfig: LevelConfig = parseLevelConfig({
    nbRow: 5,
    nbCol: 5,
    only: true,
    totalPoint: 3,
    victoryCondition: 'targetScore',
    stars: { metric: 'moves', two: 5, three: 3 },
    preList: [
      { point: { row: 0, col: 0 }, player: 'player1' },
      { point: { row: 0, col: 3 }, player: 'player1' },
      { point: { row: 1, col: 0 }, player: 'player1' },
      { point: { row: 2, col: 1 }, player: 'player1' },
      { point: { row: 2, col: 2 }, player: 'player1' },
      { point: { row: 2, col: 4 }, player: 'player1' },
      { point: { row: 3, col: 0 }, player: 'player1' },
      { point: { row: 4, col: 1 }, player: 'player1' },
      { point: { row: 4, col: 2 }, player: 'player1' },
    ],
  });

  it('correctly solves the reference puzzle (5x5, 9 preplaced dots, target 3 squares)', () => {
    const res = solvePuzzle(referencePuzzleConfig);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(3);
    expect(res.greedyMoves).toBe(4);
    expect(res.optimalCount).toBe(6);
    expect(res.optimalSolutions).toHaveLength(6);
  });

  it('validates the reference puzzle according to all 4 criteria', () => {
    const val = validatePuzzle(referencePuzzleConfig);
    expect(val.isValid).toBe(true);
    expect(val.reasons).toEqual([]);
    expect(val.optimum).toBe(3);
    expect(val.optimalCount).toBeLessThanOrEqual(6);
    expect(val.optimum).toBeLessThan(val.greedyMoves);
  });

  it('rejects puzzle when stars.three does not equal optimum', () => {
    const badStarsConfig: LevelConfig = {
      ...referencePuzzleConfig,
      stars: { metric: 'moves', two: 5, three: 2 },
    };
    const val = validatePuzzle(badStarsConfig);
    expect(val.isValid).toBe(false);
    expect(val.reasons.some((r) => r.includes('does not match optimum'))).toBe(true);
  });

  it('rejects trivial puzzle where greedy matches optimum', () => {
    // 3 corners of a single square already placed, 1 move closes it trivially
    const trivialConfig: LevelConfig = parseLevelConfig({
      nbRow: 3,
      nbCol: 3,
      only: true,
      totalPoint: 1,
      victoryCondition: 'targetScore',
      stars: { metric: 'moves', two: 2, three: 1 },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
      ],
    });
    const val = validatePuzzle(trivialConfig);
    expect(val.optimum).toBe(1);
    expect(val.greedyMoves).toBe(1);
    expect(val.isValid).toBe(false);
    expect(val.reasons.some((r) => r.includes('strictly less than greedy moves'))).toBe(true);
  });

  it('rejects unplayable puzzle where target cannot be reached', () => {
    const unplayable: LevelConfig = parseLevelConfig({
      nbRow: 2,
      nbCol: 2,
      only: true,
      totalPoint: 5,
      victoryCondition: 'targetScore',
      stars: { metric: 'moves', two: 5, three: 4 },
    });
    const val = validatePuzzle(unplayable);
    expect(val.isPlayable).toBe(false);
    expect(val.isValid).toBe(false);
    expect(val.reasons.some((r) => r.includes('target cannot be reached'))).toBe(true);
  });

  it('flags puzzle with too many optimal solutions', () => {
    const multiSolConfig: LevelConfig = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      totalPoint: 1,
      victoryCondition: 'targetScore',
      stars: { metric: 'moves', two: 5, three: 4 },
    });
    const val = validatePuzzle(multiSolConfig);
    expect(val.optimalCount).toBeGreaterThan(6);
    expect(val.reasons.some((r) => r.includes('Too many optimal solutions'))).toBe(true);
  });

  it('solves Level 17 with inactiveDots, optimum 3 and exactly 2 optimal solutions', () => {
    const lvl17 = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 3,
      coups: 5,
      inactiveDots: [{ row: 3, col: 0 }],
      preList: [
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 0 }, player: 'player1' },
        { point: { row: 3, col: 1 }, player: 'player1' },
        { point: { row: 3, col: 2 }, player: 'player1' },
        { point: { row: 4, col: 0 }, player: 'player1' },
        { point: { row: 4, col: 4 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 4, three: 3 },
    });
    const res = solvePuzzle(lvl17);
    expect(res.optimum).toBe(3);
    expect(res.optimalCount).toBe(2);
    expect(res.greedyMoves).toBe(5);
  });

  it('solves a puzzle with ice dots where thawing enables the subsequent square', () => {
    const icePuzzle = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 2,
      coups: 3,
      modifiers: [{ type: 'ice', dots: [{ row: 1, col: 3 }] }],
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 0 }, player: 'player1' },
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 3, col: 1 }, player: 'player1' },
        { point: { row: 3, col: 3 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 3, three: 2 },
    });
    const res = solvePuzzle(icePuzzle);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(2);
  });
});
