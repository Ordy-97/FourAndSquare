import { describe, expect, it } from 'vitest';
import {
  applyMove,
  computeStars,
  createGame,
  createPoint,
  getResult,
  legalMoves,
  searchPerceptionPuzzle,
  skipTurn,
} from './index.js';

describe('game-core public API', () => {
  it('runs complete lifecycle through top-level exports', () => {
    let game = createGame({
      nbRow: 3,
      nbCol: 3,
      stars: { metric: 'moves', two: 5, three: 3 },
      totalPoint: 1,
    });
    expect(getResult(game)).toBeNull();

    const moves = legalMoves(game);
    expect(moves.length).toBe(9);

    // Turn 1
    game = applyMove(game, createPoint(0, 0)).state;
    // Turn 2
    game = applyMove(game, createPoint(2, 2)).state;
    // Turn 3: skip
    game = skipTurn(game);
    expect(game.activePlayer).toBe('player2');

    // Turn 4
    game = applyMove(game, createPoint(2, 1)).state;
    // Turn 5
    game = applyMove(game, createPoint(0, 1)).state;
    // Turn 6
    game = applyMove(game, createPoint(2, 0)).state;
    // Turn 7
    game = applyMove(game, createPoint(1, 0)).state;
    // Turn 8
    game = applyMove(game, createPoint(1, 2)).state;

    // Player1 plays (1,1) -> forms square (0,0:1) and reaches totalPoint: 1
    const moveResult = applyMove(game, createPoint(1, 1));
    const finalState = moveResult.state;
    const result = getResult(finalState);

    expect(result).not.toBeNull();
    if (result) {
      expect(result.isGameOver).toBe(true);
      expect(result.winner).toBe('player1');
      expect(result.isVictory).toBe(true);

      const stars = computeStars(result, finalState.config, finalState.movesCount);
      expect(stars).toBeGreaterThanOrEqual(1);
    }
  });

  it('evaluates elapsedMs in getResult when provided', () => {
    const game = createGame({ nbRow: 4, nbCol: 4, totalTime: 60, totalPoint: 3 });
    expect(getResult(game, 10_000)).toBeNull();
    const timeoutResult = getResult(game, 61_000);
    expect(timeoutResult).not.toBeNull();
    expect(timeoutResult?.isGameOver).toBe(true);
    expect(timeoutResult?.reason).toBe('timeExhausted');
  });

  it('exposes searchPerceptionPuzzle and generates perception puzzle', () => {
    const puzzle = searchPerceptionPuzzle(3);
    expect(puzzle.seed).toBe(3);
    expect(puzzle.completionPoints).toHaveLength(2);
  });
});
