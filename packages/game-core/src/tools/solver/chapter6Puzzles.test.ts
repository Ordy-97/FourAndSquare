import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../../config/index.js';
import { solvePuzzle } from './solvePuzzle.js';
import { validateLevel } from '../validator/levelValidator.js';

describe('Chapter 6 Puzzles Verification', () => {
  it('validates Puzzle 45 (Îlot)', () => {
    const config45 = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      only: true,
      totalPoint: 3,
      coups: 5,
      victoryCondition: 'targetScore',
      modifiers: [{ type: 'tide', everyTurns: 2, warnTurns: 1 }],
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' as const },
        { point: { row: 0, col: 3 }, player: 'player1' as const },
        { point: { row: 1, col: 0 }, player: 'player1' as const },
        { point: { row: 2, col: 1 }, player: 'player1' as const },
        { point: { row: 2, col: 2 }, player: 'player1' as const },
        { point: { row: 2, col: 4 }, player: 'player1' as const },
        { point: { row: 3, col: 0 }, player: 'player1' as const },
        { point: { row: 4, col: 1 }, player: 'player1' as const },
        { point: { row: 4, col: 2 }, player: 'player1' as const },
      ],
      stars: { metric: 'moves', two: 4, three: 3 },
      bonusPolicy: { allowed: ['hint'] },
    });

    const res = solvePuzzle(config45);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBeLessThan(res.greedyMoves);
    const valRes = validateLevel(config45, { pacing: 'puzzle' });
    expect(valRes.issues).toHaveLength(0);
  });

  it('validates Puzzle 50 (Reflux)', () => {
    const config50 = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      iaLevel: 5,
      aiStyle: 'blocker',
      victoryCondition: 'noConcede',
      objective: { type: 'survive', turns: 5 },
      coups: 5,
      modifiers: [{ type: 'tide', everyTurns: 2, warnTurns: 1 }],
      preList: [
        { point: { row: 2, col: 2 }, player: 'player2' as const },
        { point: { row: 2, col: 4 }, player: 'player2' as const },
        { point: { row: 4, col: 2 }, player: 'player2' as const },
        { point: { row: 1, col: 1 }, player: 'player1' as const },
        { point: { row: 1, col: 3 }, player: 'player1' as const },
      ],
      bonusPolicy: { allowed: ['lock', 'hint'] },
      stars: { metric: 'margin', two: 0, three: 1 },
    });

    const res = solvePuzzle(config50);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBeLessThan(res.greedyMoves);
    const valRes = validateLevel(config50, { pacing: 'puzzle' });
    expect(valRes.issues).toHaveLength(0);
  });
});
