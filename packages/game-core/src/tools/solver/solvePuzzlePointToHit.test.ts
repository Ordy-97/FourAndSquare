import { describe, expect, it } from 'vitest';
import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { solvePuzzle } from './solvePuzzle.js';

describe('Puzzle Solver with pointToHit', () => {
  it('solves a puzzle requiring hitting a specific target dot', () => {
    const pointToHitConfig: LevelConfig = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      totalPoint: 1,
      coups: 2,
      pointToHit: { row: 1, col: 1 },
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 2, three: 1 },
    });

    const res = solvePuzzle(pointToHitConfig);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(1);
    expect(res.optimalSolutions.length).toBeGreaterThan(0);
  });
});
