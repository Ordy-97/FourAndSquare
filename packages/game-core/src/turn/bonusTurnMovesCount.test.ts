import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { applyMove, createGame } from './index.js';

describe('Turn Engine: movesCount during bonus turns', () => {
  it('counts every human dot placed, including successive bonus turns', () => {
    // 3x3 solo grid where human forms two squares consecutively
    let game = createGame({ nbRow: 3, nbCol: 3, only: true });
    expect(game.movesCount).toBe(0);

    // Human plays 3 preparation moves
    game = applyMove(game, createPoint(0, 0)).state;
    expect(game.movesCount).toBe(1);

    game = applyMove(game, createPoint(0, 1)).state;
    expect(game.movesCount).toBe(2);

    game = applyMove(game, createPoint(1, 0)).state;
    expect(game.movesCount).toBe(3);

    // Move 4: completes first square (0,0)-(0,1)-(1,1)-(1,0) -> triggers extra turn
    const res1 = applyMove(game, createPoint(1, 1));
    expect(res1.newSquares).toHaveLength(1);
    expect(res1.extraTurn).toBe(true);
    expect(res1.state.movesCount).toBe(4);
    expect(res1.state.scores.player1).toBe(1);
    expect(res1.state.activePlayer).toBe('player1');

    // Move 5: placed during the bonus turn, prepares second square
    const res2 = applyMove(res1.state, createPoint(0, 2));
    expect(res2.state.movesCount).toBe(5);

    // Move 6: placed next
    const res3 = applyMove(res2.state, createPoint(1, 2));
    expect(res3.state.movesCount).toBe(6);
    expect(res3.newSquares).toHaveLength(1);
    expect(res3.state.scores.player1).toBe(2);
  });
});
