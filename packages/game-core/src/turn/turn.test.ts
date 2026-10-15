import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { applyMove, createGame, legalMoves, skipTurn } from './index.js';

describe('turn engine', () => {
  it('alternates players on standard move without squares', () => {
    const game = createGame({ nbRow: 4, nbCol: 4 });
    expect(game.activePlayer).toBe('player1');

    const result = applyMove(game, createPoint(0, 0));
    expect(result.extraTurn).toBe(false);
    expect(result.state.activePlayer).toBe('player2');
    expect(result.state.movesCount).toBe(1);

    const p2Result = applyMove(result.state, createPoint(0, 1));
    expect(p2Result.state.activePlayer).toBe('player1');
    expect(p2Result.state.movesCount).toBe(1); // Human move count did not change!
  });

  it('awards combo and extra turn on square completion', () => {
    let game = createGame({ nbRow: 3, nbCol: 3 });
    game = applyMove(game, createPoint(0, 0)).state;
    game = applyMove(game, createPoint(2, 2)).state;
    game = applyMove(game, createPoint(0, 1)).state;
    game = applyMove(game, createPoint(2, 1)).state;
    game = applyMove(game, createPoint(1, 0)).state;
    game = applyMove(game, createPoint(2, 0)).state;

    const moveResult = applyMove(game, createPoint(1, 1));
    expect(moveResult.newSquares).toHaveLength(1);
    expect(moveResult.extraTurn).toBe(true);
    expect(moveResult.state.activePlayer).toBe('player1');
    expect(moveResult.state.scores.player1).toBe(1);
  });

  it('skips turn on timeout and switches from player2 to player1', () => {
    let game = createGame({ nbRow: 3, nbCol: 3 });
    game = skipTurn(game);
    expect(game.activePlayer).toBe('player2');

    game = skipTurn(game);
    expect(game.activePlayer).toBe('player1');
  });

  it('keeps activePlayer player1 in solo mode (only: true)', () => {
    let game = createGame({ nbRow: 3, nbCol: 3, only: true });
    game = applyMove(game, createPoint(0, 0)).state;
    expect(game.activePlayer).toBe('player1');
    const skipped = skipTurn(game);
    expect(skipped.activePlayer).toBe('player1');
  });

  it('handles game over conditions for moves and skips', () => {
    let game = createGame({ nbRow: 2, nbCol: 2, coups: 1 });
    game = applyMove(game, createPoint(0, 0)).state;
    expect(game.endResult.isGameOver).toBe(true);

    expect(legalMoves(game)).toHaveLength(0);
    expect(() => applyMove(game, createPoint(0, 1))).toThrow();
    expect(skipTurn(game)).toBe(game);
  });
});
