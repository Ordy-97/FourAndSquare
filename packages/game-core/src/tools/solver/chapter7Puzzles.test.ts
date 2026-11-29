import { describe, it, expect } from 'vitest';
import { solvePuzzle } from './solvePuzzle.js';
import { parseLevelConfig } from '../../config/levelConfig.js';

describe('Chapter 7 Puzzles Verification', () => {
  it('validates Puzzle 55 (Vois Large)', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: true,
      totalPoint: 1,
      coups: 4,
      victoryCondition: 'targetScore',
      shape: { shape: 'size3', count: 1 },
      preList: [
        { point: { row: 1, col: 1 }, player: 'neutral' },
        { point: { row: 4, col: 4 }, player: 'neutral' },
        { point: { row: 1, col: 2 }, player: 'neutral' },
        { point: { row: 2, col: 1 }, player: 'neutral' },
      ],
      stars: { metric: 'moves', two: 3, three: 2 },
    });

    const res = solvePuzzle(config);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(2);
    expect(res.greedyMoves).toBeGreaterThan(res.optimum);
  });

  it('validates Puzzle 60 (Le Pont)', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: true,
      totalPoint: 2,
      coups: 4,
      victoryCondition: 'targetScore',
      doubleSquare: { count: 1 },
      preList: [
        // Greedy trap at rows 0-1:
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 0, col: 2 }, player: 'player1' },
        { point: { row: 1, col: 1 }, player: 'player1' },
        // Double square bridge setup at rows 3-5:
        { point: { row: 3, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 3 }, player: 'player1' },
        { point: { row: 5, col: 5 }, player: 'player1' },
        { point: { row: 5, col: 4 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 3, three: 2 },
    });

    const res = solvePuzzle(config);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(2);
    expect(res.greedyMoves).toBeGreaterThan(res.optimum);
  });
});
