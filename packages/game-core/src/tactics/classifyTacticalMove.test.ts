import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame } from '../turn/index.js';
import { classifyTacticalMove } from './index.js';

function p(row: number, col: number, player: 'player1' | 'player2' | 'neutral') {
  return { point: createPoint(row, col), player };
}

describe('classifyTacticalMove', () => {
  it('returns block when occupying the last empty corner of a 3-corner opponent threat', () => {
    const state = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [p(0, 0, 'player2'), p(0, 1, 'player2'), p(1, 0, 'player2')],
    });
    expect(classifyTacticalMove(state, createPoint(1, 1), 'player1')).toBe('block');
    expect(classifyTacticalMove(state, createPoint(2, 2), 'player1')).toBeNull();
  });

  it('returns block for large squares and neutral-assisted opponent threats', () => {
    const state = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [p(0, 0, 'player2'), p(0, 3, 'player2'), p(3, 0, 'neutral')],
    });
    expect(classifyTacticalMove(state, createPoint(3, 3), 'player1')).toBe('block');
  });

  it('returns fork when creating at least 2 distinct 3-corner threats', () => {
    const forkState = createGame({
      nbRow: 4,
      nbCol: 4,
      preList: [p(0, 0, 'player1'), p(1, 0, 'player1'), p(1, 2, 'player1'), p(0, 2, 'player1')],
    });
    expect(classifyTacticalMove(forkState, createPoint(1, 1), 'player1')).toBe('fork');
    expect(classifyTacticalMove(forkState, createPoint(2, 2), 'player1')).toBeNull();
  });

  it('returns fork for tilted squares when allowed', () => {
    const tiltedFork = createGame({
      nbRow: 5,
      nbCol: 5,
      allowTilted: true,
      preList: [
        // Tilted square 1: (0,1), (1,3), (3,2), (2,0) -> owns (0,1), (3,2) -> playing (1,3) makes 3 corners
        p(0, 1, 'player1'),
        p(3, 2, 'player1'),
        // Tilted square 2: (1,3), (2,4), (3,3), (2,2)? Wait: (1,3),(3,4),(4,2),(2,1) -> owns (3,4),(4,2)
        p(3, 4, 'player1'),
        p(4, 2, 'player1'),
      ],
    });
    expect(classifyTacticalMove(tiltedFork, createPoint(1, 3), 'player1')).toBe('fork');
  });

  it('prioritizes fork over block and handles tilted block and invalid cells', () => {
    const bothState = createGame({
      nbRow: 5,
      nbCol: 5,
      preList: [
        p(0, 0, 'player1'),
        p(1, 0, 'player1'),
        p(0, 2, 'player1'),
        p(1, 2, 'player1'),
        p(1, 4, 'player2'),
        p(4, 1, 'player2'),
        p(4, 4, 'player2'),
      ],
    });
    expect(classifyTacticalMove(bothState, createPoint(1, 1), 'player1')).toBe('fork');

    const tiltedBlock = createGame({
      nbRow: 5,
      nbCol: 5,
      allowTilted: true,
      preList: [p(0, 1, 'player2'), p(1, 2, 'player2'), p(2, 1, 'player2')],
    });
    expect(classifyTacticalMove(tiltedBlock, createPoint(1, 0), 'player1')).toBe('block');
    expect(classifyTacticalMove(bothState, createPoint(0, 0), 'player1')).toBeNull();
    expect(classifyTacticalMove(bothState, createPoint(9, 9), 'player1')).toBeNull();
  });
});
