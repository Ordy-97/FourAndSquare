import { describe, it, expect } from 'vitest';
import { createPoint } from '../grid/index.js';
import { assertLegalMove, computeNextPlayer, updateDoubleMoves } from './turnHelpers.js';
import { createGame } from './createGame.js';

describe('Turn Engine: turnHelpers', () => {
  it('computeNextPlayer handles extraTurn, solo, and alternating players', () => {
    expect(computeNextPlayer('player1', true, false)).toBe('player1');
    expect(computeNextPlayer('player2', true, false)).toBe('player2');
    expect(computeNextPlayer('player1', false, true)).toBe('player1');
    expect(computeNextPlayer('player2', false, true)).toBe('player1');
    expect(computeNextPlayer('player1', false, false)).toBe('player2');
    expect(computeNextPlayer('player2', false, false)).toBe('player1');
  });

  it('updateDoubleMoves tracks double squares for player1 and player2', () => {
    const initial = { player1: 0, player2: 0 };
    const p1Double = updateDoubleMoves(initial, 'player1', 2);
    expect(p1Double).toEqual({ player1: 1, player2: 0 });

    const p2Double = updateDoubleMoves(p1Double, 'player2', 3);
    expect(p2Double).toEqual({ player1: 1, player2: 1 });

    const single = updateDoubleMoves(p2Double, 'player1', 1);
    expect(single).toEqual({ player1: 1, player2: 1 });

    const fromUndefined = updateDoubleMoves(undefined, 'player1', 2);
    expect(fromUndefined).toEqual({ player1: 1, player2: 0 });
  });

  it('assertLegalMove throws if cell is occupied or game is over', () => {
    const game = createGame({ nbRow: 4, nbCol: 4 });
    expect(() => assertLegalMove(game, createPoint(0, 0))).not.toThrow();

    const gameOverState = {
      ...game,
      endResult: {
        isGameOver: true,
        winner: 'player1' as const,
        reason: 'targetScoreReached' as const,
      },
    };
    expect(() => assertLegalMove(gameOverState, createPoint(0, 0))).toThrow(
      'Illegal move: point is occupied or game is over',
    );
  });
});
