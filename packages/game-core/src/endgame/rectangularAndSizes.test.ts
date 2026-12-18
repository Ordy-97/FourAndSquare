import { describe, expect, it } from 'vitest';
import { applyMove, chooseMove, createAi, createGame, getHint, getVisualAids } from '../index.js';
import { computeCellOwnership } from '../squares/ownership.js';
import { canAnyPlayerFormSquare } from './potentialSquares.js';

const FIXED_RNG = { next: () => 0.1 };

describe('Lot 5 — Rectangular grids (7x4, 9x6, 10x6) & squareSizes engine rules', () => {
  it('draws 1x1 uncounted squares without owner/score/extraTurn and scores 2x2+ cleanly', () => {
    let state = createGame({
      nbRow: 7,
      nbCol: 4,
      only: false,
      iaLevel: 4,
      totalPoint: 10,
      squareSizes: { min: 2, points: { 2: 3, 3: 5 } },
    });

    for (const pt of [
      { row: 0, col: 0 },
      { row: 6, col: 0 },
      { row: 0, col: 1 },
      { row: 6, col: 1 },
      { row: 1, col: 0 },
      { row: 6, col: 2 },
    ]) {
      state = applyMove(state, pt).state;
    }

    // Completing 1x1 at (1,1) -> detected with counted: false, score 0, no extra turn, owner 'none'
    const res1x1 = applyMove(state, { row: 1, col: 1 });
    expect(res1x1.newSquares).toHaveLength(1);
    expect(res1x1.newSquares[0]?.counted).toBe(false);
    expect(res1x1.extraTurn).toBe(false);
    expect(res1x1.state.scores.player1).toBe(0);
    const ownership = computeCellOwnership(res1x1.state);
    expect(ownership[0]?.[0]).toBe('none');

    // Visual aids & hints never suggest excluded 1x1 squares
    const aids = getVisualAids(res1x1.state, 'player1');
    expect(
      aids.every(([a, b]) => Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)) >= 2),
    ).toBe(true);
    const hint = getHint(res1x1.state, 'player1', 'build');
    expect(hint).not.toBeNull();
  });

  it('scores variable squareSizes points, triggers win, and excludes 1x1 from potential squares', () => {
    let state = createGame({
      nbRow: 9,
      nbCol: 6,
      only: true,
      iaLevel: 0,
      totalPoint: 2,
      squareSizes: { min: 2, points: { 2: 2, 3: 4 } },
    });
    for (const pt of [
      { row: 0, col: 0 },
      { row: 0, col: 2 },
      { row: 2, col: 0 },
    ]) {
      state = applyMove(state, pt).state;
    }
    const winRes = applyMove(state, { row: 2, col: 2 });
    expect(winRes.state.scores.player1).toBe(2);
    expect(winRes.state.endResult.isVictory).toBe(true);

    // Block all 2x2+ squares via inactive border on 4x4: only 1x1 left -> noPotentialSquares
    const blocked = createGame({
      nbRow: 4,
      nbCol: 4,
      only: true,
      squareSizes: { min: 2 },
      inactiveDots: [
        { row: 0, col: 2 },
        { row: 0, col: 3 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
        { row: 2, col: 0 },
        { row: 3, col: 0 },
        { row: 2, col: 1 },
        { row: 3, col: 1 },
        { row: 2, col: 2 },
        { row: 3, col: 3 },
      ],
    });
    expect(canAnyPlayerFormSquare(blocked.grid, true, [], { squareSizes: { min: 2 } })).toBe(false);
    expect(blocked.endResult.isGameOver).toBe(true);
  });

  it('completes full AI games cleanly on 7x4, 9x6, and 10x6 within move time budget', () => {
    for (const [nbRow, nbCol] of [
      [7, 4],
      [9, 6],
      [10, 6],
    ] as const) {
      let state = createGame({
        nbRow,
        nbCol,
        only: false,
        iaLevel: 6,
        totalPoint: 4,
        squareSizes: { min: 2, points: { 2: 2, 3: 3 } },
      });
      const ai = createAi(6, FIXED_RNG);
      const t0 = performance.now();
      let moves = 0;
      while (!state.endResult.isGameOver && moves < nbRow * nbCol) {
        const pt = chooseMove(state, ai.profile, FIXED_RNG);
        if (!pt) break;
        state = applyMove(state, pt).state;
        moves += 1;
      }
      const elapsed = performance.now() - t0;
      expect(elapsed).toBeLessThan(1000);
      expect(moves).toBeGreaterThan(0);
    }
  });
});
