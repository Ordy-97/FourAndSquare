import { describe, expect, it } from 'vitest';
import { applyMove, createGame, createPoint, parseLevelConfig, solvePuzzle } from '../../index.js';

// Level 30 layout: a gold square is worth 2 points, so 3 points need two squares (gold + normal).
const LEVEL_30 = {
  nbRow: 6,
  nbCol: 6,
  only: true,
  totalPoint: 3,
  coups: 4,
  victoryCondition: 'targetScore',
  modifiers: [{ type: 'gold', dots: [{ row: 2, col: 2 }] }],
  preList: [
    [3, 3],
    [0, 0],
    [5, 0],
    [3, 4],
    [1, 3],
    [5, 4],
    [1, 2],
    [4, 2],
    [2, 5],
    [5, 5],
    [2, 0],
    [5, 1],
  ].map(([row, col]) => ({ point: { row, col }, player: 'player1' })),
  bonusPolicy: { allowed: ['hint'] },
} as const;

describe('gold scoring in puzzle levels (level 30)', () => {
  it('a single gold square (2 pts) does not reach a 3-point target', () => {
    let state = createGame(parseLevelConfig(LEVEL_30));
    state = applyMove(state, createPoint(2, 2)).state;
    state = applyMove(state, createPoint(2, 3)).state;
    expect(state.scores.player1).toBe(2);
    expect(state.endResult.isGameOver).toBe(false);
  });

  it('the solver counts gold points and solves in 3 moves using at least 2 squares', () => {
    const res = solvePuzzle(parseLevelConfig(LEVEL_30));
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(3);
    expect(res.optimum).toBeLessThan(res.greedyMoves);

    const best = res.optimalSolutions[0];
    expect(best).toBeDefined();
    let state = createGame(parseLevelConfig(LEVEL_30));
    for (const move of best ?? []) {
      state = applyMove(state, move).state;
    }
    expect(state.completedSquares.length).toBeGreaterThanOrEqual(2);
    expect(state.scores.player1).toBeGreaterThanOrEqual(3);
    expect(state.endResult.isVictory).toBe(true);
  });
});
