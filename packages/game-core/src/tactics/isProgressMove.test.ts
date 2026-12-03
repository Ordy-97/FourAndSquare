import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame } from '../turn/index.js';
import { isProgressMove } from './index.js';

function p(row: number, col: number, player: 'player1' | 'player2' | 'neutral') {
  return { point: createPoint(row, col), player };
}

describe('isProgressMove', () => {
  it('returns true when closing a square', () => {
    const state = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [p(0, 0, 'player1'), p(0, 1, 'player1'), p(1, 0, 'player1')],
    });
    expect(isProgressMove(state, createPoint(1, 1), 'player1')).toBe(true);
  });

  it('returns true when bringing a formable square to 2 or 3 corners', () => {
    const state = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [p(0, 0, 'player1')],
    });
    expect(isProgressMove(state, createPoint(0, 1), 'player1')).toBe(true);
    expect(isProgressMove(state, createPoint(2, 2), 'player1')).toBe(true);
  });

  it('returns true when blocking an opponent 3-corner threat', () => {
    const state = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [p(0, 0, 'player2'), p(0, 1, 'player2'), p(1, 0, 'player2')],
    });
    expect(isProgressMove(state, createPoint(1, 1), 'player1')).toBe(true);
  });

  it('returns false for isolated moves, occupied cells, out-of-bounds, and blocked squares', () => {
    const state = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [p(0, 0, 'player1'), p(0, 1, 'player2'), p(1, 0, 'player2')],
    });
    expect(isProgressMove(state, createPoint(3, 4), 'player1')).toBe(false);
    expect(isProgressMove(state, createPoint(0, 0), 'player1')).toBe(false);
    expect(isProgressMove(state, createPoint(5, 5), 'player1')).toBe(false);
    expect(isProgressMove(state, createPoint(1, 1), 'player1')).toBe(false);
  });

  it('handles large squares, neutral stones, and tilted squares when allowed', () => {
    const largeNeutral = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [p(0, 0, 'neutral')],
    });
    expect(isProgressMove(largeNeutral, createPoint(0, 3), 'player1')).toBe(true);

    const tiltedDisallowed = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [p(0, 1, 'player1')],
      allowTilted: false,
    });
    expect(isProgressMove(tiltedDisallowed, createPoint(1, 3), 'player1')).toBe(false);

    const tiltedAllowed = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [p(0, 1, 'player1')],
      allowTilted: true,
    });
    expect(isProgressMove(tiltedAllowed, createPoint(1, 3), 'player1')).toBe(true);
  });
});
