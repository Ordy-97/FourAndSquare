import { describe, it, expect } from 'vitest';
import { createPoint, parseLevelConfig } from '../index.js';
import { createGame, applyMove, applyThaw } from './index.js';
import { createSquare } from '../squares/index.js';
import { findClosestIceDot, chooseIceDotToThaw, scoreIceDotForPlayer } from '../modifiers/ice.js';

describe('Ice Turn and Thawing in Duel and Edge Cases', () => {
  it('thaws specified thawDots when provided in ApplyMoveOptions', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [
        {
          type: 'ice',
          dots: [
            { row: 0, col: 4 },
            { row: 4, col: 4 },
          ],
        },
      ],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const res = applyMove(state, createPoint(1, 1), undefined, {
      thawDots: [{ row: 4, col: 4 }],
    });
    expect(res.thawedDots).toEqual([{ row: 4, col: 4 }]);
    expect(res.state.iceDots).toEqual([{ row: 0, col: 4 }]);
  });

  it('thaws strategic ice dot when player2 completes a square in duel', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      iaLevel: 5,
      modifiers: [
        {
          type: 'ice',
          dots: [
            { row: 0, col: 4 },
            { row: 4, col: 4 },
          ],
        },
      ],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(4, 0)).state; // p1
    state = applyMove(state, createPoint(0, 0)).state; // p2
    state = applyMove(state, createPoint(4, 1)).state; // p1
    state = applyMove(state, createPoint(0, 1)).state; // p2
    state = applyMove(state, createPoint(4, 2)).state; // p1
    state = applyMove(state, createPoint(1, 0)).state; // p2
    state = applyMove(state, createPoint(4, 3)).state; // p1
    const p2WinRes = applyMove(state, createPoint(1, 1)); // p2 closes square

    expect(p2WinRes.newSquares).toHaveLength(1);
    expect(p2WinRes.thawedDots).toHaveLength(1);
  });

  it('handles applyThaw fallback when target dot is not in iceDots', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'ice', dots: [{ row: 2, col: 2 }] }],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const res = applyMove(state, createPoint(1, 1), undefined, { manualThaw: true });

    // Passing a non-matching dot falls back to closest
    const fallbackThaw = applyThaw(res.state, createPoint(9, 9));
    expect(fallbackThaw.thawedDot).toEqual({ row: 2, col: 2 });
  });

  it('breaks ties deterministically in findClosestIceDot', () => {
    const sq = createSquare(createPoint(1, 1), 2, 'player1'); // center is (2, 2)
    // Both (2, 0) and (0, 2) have dist squared = 4
    const dotA = createPoint(0, 2);
    const dotB = createPoint(2, 0);
    const chosen = findClosestIceDot(sq, [dotB, dotA]);
    expect(chosen).toEqual(dotA); // row 0 < row 2
  });

  it('handles applyThaw when completedSquares is empty and chooseIceDotToThaw edge cases', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'ice', dots: [{ row: 1, col: 1 }] }],
    });
    const state = createGame(config);
    const thawInitial = applyThaw(state);
    expect(thawInitial.thawedDot).toEqual({ row: 1, col: 1 });

    const sq = createSquare(createPoint(0, 0), 1, 'player2');
    expect(
      chooseIceDotToThaw({
        grid: state.grid,
        player: 'player2',
        square: sq,
        iceDots: [],
      }),
    ).toBeNull();

    expect(
      chooseIceDotToThaw({
        grid: state.grid,
        player: 'player2',
        square: sq,
        iceDots: [{ row: 1, col: 1 }],
      }),
    ).toEqual({ row: 1, col: 1 });
  });

  it('scores potential squares with 2, 1, or 0 owned corners in scoreIceDotForPlayer', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 2 }, player: 'player2' },
      ],
      modifiers: [{ type: 'ice', dots: [{ row: 2, col: 0 }] }],
    });
    const state = createGame(config);
    const score = scoreIceDotForPlayer(state.grid, 'player2', { row: 2, col: 0 });
    expect(score).toBeGreaterThan(0);

    const configOne = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      preList: [{ point: { row: 0, col: 0 }, player: 'player2' }],
      modifiers: [{ type: 'ice', dots: [{ row: 0, col: 2 }] }],
    });
    const scoreOne = scoreIceDotForPlayer(createGame(configOne).grid, 'player2', {
      row: 0,
      col: 2,
    });
    expect(scoreOne).toBeGreaterThan(0);
  });

  it('covers tie-break on same row in findClosestIceDot', () => {
    const sq = createSquare(createPoint(0, 1), 2, 'player1');
    const dotLeft = createPoint(1, 1);
    const dotRight = createPoint(1, 3);
    const chosen = findClosestIceDot(sq, [dotRight, dotLeft]);
    expect(chosen).toEqual(dotLeft);
  });

  it('handles applyThaw when iceDots is empty or pendingThawCount is present', () => {
    const noIceConfig = parseLevelConfig({ nbRow: 5, nbCol: 5, only: true });
    const noIceState = createGame(noIceConfig);
    expect(applyThaw(noIceState)).toEqual({ state: noIceState, thawedDot: null });

    const iceConfig = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'ice', dots: [{ row: 1, col: 1 }] }],
    });
    const pendingState = { ...createGame(iceConfig), pendingThawCount: 2 };
    const thawedRes = applyThaw(pendingState);
    expect(thawedRes.state.pendingThawCount).toBe(1);
  });
});
