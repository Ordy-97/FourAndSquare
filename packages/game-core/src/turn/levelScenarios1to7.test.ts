import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { computeStars } from '../stars/index.js';
import { applyMove, createGame, legalMoves } from './index.js';

describe('Level specific scenarios (levels 1-7)', () => {
  it('Level 1: Solo mode 4x4 grid forms 1 square in 4 moves with 3 stars', () => {
    const config = {
      nbRow: 4,
      nbCol: 4,
      only: true,
      totalPoint: 1,
      coups: 4,
      stars: { metric: 'moves' as const, two: 5, three: 4 },
      victoryCondition: 'targetScore' as const,
    };
    let game = createGame(config);
    expect(game.activePlayer).toBe('player1');

    game = applyMove(game, createPoint(0, 0)).state;
    expect(game.activePlayer).toBe('player1');
    game = applyMove(game, createPoint(0, 1)).state;
    expect(game.activePlayer).toBe('player1');
    game = applyMove(game, createPoint(1, 0)).state;
    expect(game.activePlayer).toBe('player1');

    const lastMove = applyMove(game, createPoint(1, 1));
    expect(lastMove.state.endResult.isGameOver).toBe(true);
    expect(lastMove.state.endResult.winner).toBe('player1');
    expect(lastMove.state.endResult.isVictory).toBe(true);
    expect(lastMove.state.scores.player1).toBe(1);
    expect(lastMove.state.movesCount).toBe(4);

    const stars = computeStars(
      lastMove.state.endResult,
      lastMove.state.config,
      lastMove.state.movesCount,
    );
    expect(stars).toBe(3);
  });

  it('Level 4: Blocking puzzle with preList, coups = 1, pointToHit and noConcede', () => {
    // Player 2 has 3 corners: (0,0), (0,1), (1,0). Missing corner is (1,1).
    const config = {
      nbRow: 3,
      nbCol: 3,
      coups: 1,
      victoryCondition: 'noConcede' as const,
      pointToHit: createPoint(1, 1),
      preList: [
        { point: createPoint(0, 0), player: 'player2' as const },
        { point: createPoint(0, 1), player: 'player2' as const },
        { point: createPoint(1, 0), player: 'player2' as const },
      ],
    };
    // Correct move: player1 blocks the square at (1,1)
    let game = createGame(config);
    const winMove = applyMove(game, createPoint(1, 1));
    expect(winMove.state.endResult.isGameOver).toBe(true);
    expect(winMove.state.endResult.reason).toBe('movesExhausted');
    expect(winMove.state.endResult.winner).toBe('player1');
    expect(winMove.state.endResult.isVictory).toBe(true);

    // Blunder move: player1 plays (2,2), failing to block -> opponent still can score
    game = createGame(config);
    const blunder = applyMove(game, createPoint(2, 2));
    expect(blunder.state.endResult.isGameOver).toBe(true);
    expect(blunder.state.endResult.reason).toBe('movesExhausted');
    expect(blunder.state.endResult.winner).toBe('player2');
    expect(blunder.state.endResult.isVictory).toBe(false);
  });

  it('Level 7: Limit of 25 human moves', () => {
    const config = { nbRow: 8, nbCol: 8, coups: 25, victoryCondition: 'maxSquares' as const };
    let game = createGame(config);
    while (game.movesCount < 25 && !game.endResult.isGameOver) {
      const moves = legalMoves(game);
      const move = moves[0];
      if (!move) {
        break;
      }
      game = applyMove(game, move).state;
    }
    expect(game.movesCount).toBe(25);
    expect(game.endResult.isGameOver).toBe(true);
    expect(game.endResult.reason).toBe('movesExhausted');
  });
});
