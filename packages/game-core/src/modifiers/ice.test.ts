import { describe, it, expect } from 'vitest';
import { createPoint, parseLevelConfig } from '../index.js';
import { createGame, applyMove, applyThaw, legalMoves } from '../turn/index.js';
import { createSquare } from '../squares/index.js';
import {
  getIceDots,
  findClosestIceDot,
  chooseIceDotToThaw,
  thawIceDot,
  scoreIceDotForPlayer,
} from './ice.js';
import { isLockTargetValid } from '../bonuses/validateBonusUse.js';

describe('Ice Modifier Mechanics and Thawing', () => {
  it('extracts ice dots from level config', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [
        {
          type: 'ice',
          dots: [
            { row: 1, col: 1 },
            { row: 3, col: 3 },
          ],
        },
      ],
    });
    const dots = getIceDots(config);
    expect(dots).toHaveLength(2);
    expect(dots[0]).toEqual({ row: 1, col: 1 });
    expect(dots[1]).toEqual({ row: 3, col: 3 });
  });

  it('determines the closest ice dot to a square formed', () => {
    const sq = createSquare(createPoint(0, 0), 2, 'player1');
    const iceDots = [createPoint(4, 4), createPoint(1, 2), createPoint(0, 3)];
    const closest = findClosestIceDot(sq, iceDots);
    expect(closest).toEqual(createPoint(1, 2));
    expect(findClosestIceDot(sq, [])).toBeNull();
  });

  it('chooses closest ice dot for low AI and strategic ice dot for AI level >= 5', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [
        {
          type: 'ice',
          dots: [
            { row: 0, col: 2 },
            { row: 4, col: 4 },
          ],
        },
      ],
    });
    const state = createGame(config);
    const sq = createSquare(createPoint(0, 0), 1, 'player2');
    const lowChoice = chooseIceDotToThaw({
      grid: state.grid,
      player: 'player2',
      square: sq,
      iceDots: state.iceDots ?? [],
      aiLevel: 4,
    });
    expect(lowChoice).toEqual({ row: 0, col: 2 });

    const highChoice = chooseIceDotToThaw({
      grid: state.grid,
      player: 'player2',
      square: sq,
      iceDots: state.iceDots ?? [],
      aiLevel: 5,
    });
    expect(highChoice).toBeDefined();
    expect(scoreIceDotForPlayer(state.grid, 'player2', { row: 0, col: 2 })).toBeGreaterThanOrEqual(
      0,
    );
  });

  it('initializes ice dots as inactive and thaws when a square is completed', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [{ type: 'ice', dots: [{ row: 2, col: 2 }] }],
    });
    let state = createGame(config);
    expect(state.iceDots).toHaveLength(1);
    expect(legalMoves(state).some((p) => p.row === 2 && p.col === 2)).toBe(false);

    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const res = applyMove(state, createPoint(1, 1));

    expect(res.newSquares).toHaveLength(1);
    expect(res.thawedDots).toEqual([{ row: 2, col: 2 }]);
    expect(res.state.iceDots).toHaveLength(0);
    expect(legalMoves(res.state).some((p) => p.row === 2 && p.col === 2)).toBe(true);
  });

  it('supports manual thawing and explicit applyThaw call', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      modifiers: [
        {
          type: 'ice',
          dots: [
            { row: 2, col: 2 },
            { row: 4, col: 4 },
          ],
        },
      ],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const res = applyMove(state, createPoint(1, 1), undefined, { manualThaw: true });

    expect(res.state.pendingThawCount).toBe(1);
    expect(res.state.iceDots).toHaveLength(2);

    const thawRes = applyThaw(res.state, createPoint(4, 4));
    expect(thawRes.thawedDot).toEqual({ row: 4, col: 4 });
    expect(thawRes.state.iceDots).toHaveLength(1);
    expect(thawRes.state.pendingThawCount).toBe(0);

    const emptyThaw = applyThaw(thawRes.state);
    expect(emptyThaw.thawedDot).toEqual({ row: 2, col: 2 });
    expect(emptyThaw.state.iceDots).toHaveLength(0);
    expect(applyThaw(emptyThaw.state).thawedDot).toBeNull();
  });

  it('prevents Verrou (lock) on frozen dots and allows it on thawed dots', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'ice', dots: [{ row: 1, col: 1 }] }],
    });
    const state = createGame(config);
    expect(isLockTargetValid(config, state.grid, createPoint(1, 1))).toBe(false);

    const { nextGrid, nextIceDots } = thawIceDot(
      state.grid,
      state.iceDots ?? [],
      createPoint(1, 1),
    );
    expect(nextIceDots).toHaveLength(0);
    expect(isLockTargetValid(config, nextGrid, createPoint(1, 1))).toBe(true);
  });
});
