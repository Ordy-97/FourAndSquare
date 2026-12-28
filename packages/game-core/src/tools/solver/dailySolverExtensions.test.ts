import { describe, expect, it } from 'vitest';
import { applyMove, createGame, createPoint, parseLevelConfig, solvePuzzle } from '../../index.js';

describe('solver extensions for daily v2', () => {
  it('handles squareSizes.points in both optimal and greedy solvers', () => {
    const cfg = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      totalPoint: 4,
      coups: 5,
      squareSizes: { points: { '1': 1, '2': 3, '3': 6 } },
      preList: [
        // 1x1 decoy (1 pt)
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        // 2x2 square (3 pts) missing 2 corners
        { point: { row: 3, col: 2 }, player: 'player1' },
        { point: { row: 5, col: 2 }, player: 'player1' },
      ],
    });
    const res = solvePuzzle(cfg);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(3);
    const sol = res.optimalSolutions[0] ?? [];
    let state = createGame(cfg);
    for (const pt of sol) state = applyMove(state, pt).state;
    expect(state.endResult.isVictory).toBe(true);
  });

  it('merges neutral dots identically to createGame', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 1,
      coups: 2,
      modifiers: [{ type: 'neutral', startsAtTurn: 1, dots: [{ row: 0, col: 0 }] }],
      preList: [
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
      ],
    });
    const res = solvePuzzle(cfg);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(1);
    expect(res.optimalSolutions[0]).toEqual([createPoint(1, 1)]);
  });

  it('handles doubleSquare objective without requiring totalPoint to match square count', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 2,
      coups: 3,
      objective: { type: 'doubleSquare', count: 1 },
      preList: [
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 1, col: 3 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
        { point: { row: 2, col: 3 }, player: 'player1' },
      ],
    });
    const res = solvePuzzle(cfg);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(1);
    const sol = res.optimalSolutions[0] ?? [];
    let state = createGame(cfg);
    for (const pt of sol) state = applyMove(state, pt).state;
    expect(state.endResult.isVictory).toBe(true);
  });

  it('preserves inactive ice dots across backtracking and returns a playable thaw order', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 2,
      coups: 3,
      modifiers: [{ type: 'ice', startsAtTurn: 1, dots: [{ row: 3, col: 2 }] }],
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 2, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 3 }, player: 'player1' },
      ],
    });
    const res = solvePuzzle(cfg);
    expect(res.isPlayable).toBe(true);
    expect(res.optimum).toBe(2);
    const sol = res.optimalSolutions[0] ?? [];
    let state = createGame(cfg);
    for (const pt of sol) state = applyMove(state, pt).state;
    expect(state.endResult.isVictory).toBe(true);
  });
});
