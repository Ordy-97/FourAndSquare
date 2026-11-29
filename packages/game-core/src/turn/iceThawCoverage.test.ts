import { describe, it, expect } from 'vitest';
import { createPoint, parseLevelConfig } from '../index.js';
import { createGame, applyThaw } from './index.js';
import { createSquare } from '../squares/index.js';
import { findClosestIceDot, scoreIceDotForPlayer } from '../modifiers/index.js';

describe('Ice Thaw Coverage Details', () => {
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
