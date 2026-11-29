import { describe, it, expect } from 'vitest';
import { solvePuzzle } from './solvePuzzle.js';
import { parseLevelConfig } from '../../config/levelConfig.js';

describe('Chapter 8 Puzzles Verification', () => {
  it('validates Puzzle 66 (Épreuve du Génie)', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: true,
      totalPoint: 3,
      coups: 4,
      victoryCondition: 'targetScore',
      bonusPolicy: { allowed: ['hint'] },
      modifiers: [
        { type: 'ice', dots: [{ row: 5, col: 2 }] },
        { type: 'gold', dots: [{ row: 5, col: 1 }] },
      ],
      preList: [
        // Decoy square for greedy: (0,0)-(1,1) -> missing (1,1)
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },

        // Square A (unfreezes 5,2 on move 1): (2,5)-(3,6) -> missing (3,5)
        { point: { row: 2, col: 5 }, player: 'player1' },
        { point: { row: 2, col: 6 }, player: 'player1' },
        { point: { row: 3, col: 6 }, player: 'player1' },

        // Double square setup:
        // Square B: (4,1)-(5,2) & Square C: (5,1)-(6,2)
        // Shared missing side: (5,1) and (5,2)
        { point: { row: 4, col: 1 }, player: 'player1' },
        { point: { row: 4, col: 2 }, player: 'player1' },
        { point: { row: 6, col: 1 }, player: 'player1' },
        { point: { row: 6, col: 2 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 4, three: 3 },
    });

    const res = solvePuzzle(config);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(3);
    expect(res.greedyMoves).toBe(4);
  });

  it('validates Puzzle 70 (Casse-tête Final - Pure Trial)', () => {
    const config = parseLevelConfig({
      nbRow: 8,
      nbCol: 8,
      only: true,
      totalPoint: 4,
      coups: 5,
      victoryCondition: 'targetScore',
      shape: { shape: 'tilted', count: 1 },
      bonusPolicy: { allowed: 'none', pure: true },
      preList: [
        // Decoy 1x1 for greedy: (0,0), (0,1), (1,0) -> missing (1,1)
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },

        // Tilted/Axis block configuration in rows 3-5:
        { point: { row: 3, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 3 }, player: 'player1' },
        { point: { row: 4, col: 5 }, player: 'player1' },
        { point: { row: 5, col: 4 }, player: 'player1' },
        { point: { row: 5, col: 5 }, player: 'player1' },
      ],
      stars: { metric: 'moves', two: 5, three: 4 },
    });

    const res = solvePuzzle(config);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(4);
    expect(res.greedyMoves).toBe(5);
  }, 90000);
});
