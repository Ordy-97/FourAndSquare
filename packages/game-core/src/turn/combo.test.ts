import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { applyMove, createGame } from './index.js';

describe('combo and bonus turn rules', () => {
  it('awards 2 points and exactly 1 bonus turn for a double square in 1 move', () => {
    // Setup 2 adjacent squares missing their shared corner (1,1)
    // Left square: (0,0), (0,1), (1,0), (1,1)
    // Right square: (0,1), (0,2), (1,1), (1,2)
    const game = createGame({
      nbRow: 3,
      nbCol: 3,
      preList: [
        { point: createPoint(0, 0), player: 'player1' },
        { point: createPoint(0, 1), player: 'player1' },
        { point: createPoint(0, 2), player: 'player1' },
        { point: createPoint(1, 0), player: 'player1' },
        { point: createPoint(1, 2), player: 'player1' },
      ],
    });

    const result = applyMove(game, createPoint(1, 1));
    expect(result.newSquares).toHaveLength(2);
    expect(result.extraTurn).toBe(true);
    expect(result.state.scores.player1).toBe(2);
    expect(result.state.activePlayer).toBe('player1');
  });

  it('allows chaining bonus turns over 3 consecutive moves', () => {
    // 3 disjoint squares ready to be closed one by one by player1
    const game = createGame({
      nbRow: 6,
      nbCol: 6,
      preList: [
        // Square 1 corners: (0,0), (0,1), (1,0) missing (1,1)
        { point: createPoint(0, 0), player: 'player1' },
        { point: createPoint(0, 1), player: 'player1' },
        { point: createPoint(1, 0), player: 'player1' },
        // Square 2 corners: (0,3), (0,4), (1,3) missing (1,4)
        { point: createPoint(0, 3), player: 'player1' },
        { point: createPoint(0, 4), player: 'player1' },
        { point: createPoint(1, 3), player: 'player1' },
        // Square 3 corners: (3,0), (3,1), (4,0) missing (4,1)
        { point: createPoint(3, 0), player: 'player1' },
        { point: createPoint(3, 1), player: 'player1' },
        { point: createPoint(4, 0), player: 'player1' },
      ],
    });

    // Move 1 completes square 1
    const res1 = applyMove(game, createPoint(1, 1));
    expect(res1.newSquares).toHaveLength(1);
    expect(res1.extraTurn).toBe(true);
    expect(res1.state.activePlayer).toBe('player1');
    expect(res1.state.scores.player1).toBe(1);

    // Move 2 completes square 2 (chain #2)
    const res2 = applyMove(res1.state, createPoint(1, 4));
    expect(res2.newSquares).toHaveLength(1);
    expect(res2.extraTurn).toBe(true);
    expect(res2.state.activePlayer).toBe('player1');
    expect(res2.state.scores.player1).toBe(2);

    // Move 3 completes square 3 (chain #3)
    const res3 = applyMove(res2.state, createPoint(4, 1));
    expect(res3.newSquares).toHaveLength(1);
    expect(res3.extraTurn).toBe(true);
    expect(res3.state.activePlayer).toBe('player1');
    expect(res3.state.scores.player1).toBe(3);

    // Move 4 does not complete any square -> turn ends, player2 becomes active
    const res4 = applyMove(res3.state, createPoint(5, 5));
    expect(res4.newSquares).toHaveLength(0);
    expect(res4.extraTurn).toBe(false);
    expect(res4.state.activePlayer).toBe('player2');
  });
});
