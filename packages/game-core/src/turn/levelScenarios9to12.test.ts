import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { computeStars } from '../stars/index.js';
import { applyMove, createGame, skipTurn } from './index.js';

describe('Level specific scenarios (levels 9-12)', () => {
  it('Level 9: Exhaustion of totalTime with elapsedMs', () => {
    const config = {
      nbRow: 4,
      nbCol: 4,
      totalTime: 60,
      totalPoint: 3,
      victoryCondition: 'targetScore' as const,
    };
    let game = createGame(config);
    // Move within allowed time (30 seconds = 30000ms)
    game = applyMove(game, createPoint(0, 0), 30_000).state;
    expect(game.endResult.isGameOver).toBe(false);

    // Move after timeout (61 seconds = 61000ms >= 60000ms)
    const timedOut = applyMove(game, createPoint(0, 1), 61_000);
    expect(timedOut.state.endResult.isGameOver).toBe(true);
    expect(timedOut.state.endResult.reason).toBe('timeExhausted');
  });

  it('Level 10: Move efficiency under 5 moves with targetScore and stars', () => {
    // 2 disjoint squares
    const config = {
      nbRow: 5,
      nbCol: 5,
      coups: 5,
      stars: { metric: 'moves' as const, two: 4, three: 3 },
      totalPoint: 2,
      victoryCondition: 'targetScore' as const,
      preList: [
        // Square 1: (0,0)-(1,1) missing (1,1)
        { point: createPoint(0, 0), player: 'player1' as const },
        { point: createPoint(0, 1), player: 'player1' as const },
        { point: createPoint(1, 0), player: 'player1' as const },
        // Square 2: (3,3)-(4,4) missing (4,4)
        { point: createPoint(3, 3), player: 'player1' as const },
        { point: createPoint(3, 4), player: 'player1' as const },
        { point: createPoint(4, 3), player: 'player1' as const },
      ],
    };
    let game = createGame(config);
    // Move 1 closes first square (combo: extra turn)
    game = applyMove(game, createPoint(1, 1)).state;
    expect(game.scores.player1).toBe(1);
    expect(game.activePlayer).toBe('player1');

    // Move 2 closes second square -> reaches totalPoint 2 in 2 moves
    const finalMove = applyMove(game, createPoint(4, 4));
    expect(finalMove.state.endResult.isGameOver).toBe(true);
    expect(finalMove.state.endResult.reason).toBe('targetScoreReached');
    expect(finalMove.state.movesCount).toBe(2);

    const stars = computeStars(
      finalMove.state.endResult,
      finalMove.state.config,
      finalMove.state.movesCount,
    );
    expect(stars).toBe(3); // <= coup3 (2 <= 3)
  });

  it('Level 11: chronoTurn mode with skipTurn on timeout', () => {
    const config = { nbRow: 4, nbCol: 4, mode: 'chronoTurn' as const };
    let game = createGame(config);
    expect(game.activePlayer).toBe('player1');

    // Timeout triggers skipTurn
    game = skipTurn(game, 5000);
    expect(game.activePlayer).toBe('player2');
    expect(game.movesCount).toBe(1); // p1 consumed a turn

    // Player 2 times out
    game = skipTurn(game, 10000);
    expect(game.activePlayer).toBe('player1');
    expect(game.movesCount).toBe(1); // p2 does not increment human movesCount
  });

  it('Level 12: noConcede master duel against AI', () => {
    const config = { nbRow: 4, nbCol: 4, totalPoint: 2, victoryCondition: 'noConcede' as const };

    // AI forms a square -> immediate defeat with reason opponentScored
    const blunderGame = createGame({
      ...config,
      preList: [
        { point: createPoint(0, 0), player: 'player2' as const },
        { point: createPoint(0, 1), player: 'player2' as const },
        { point: createPoint(1, 0), player: 'player2' as const },
      ],
    });
    // P1 plays a passive move (3,3)
    const p1Move = applyMove(blunderGame, createPoint(3, 3));
    // P2 closes square
    const p2Move = applyMove(p1Move.state, createPoint(1, 1));
    expect(p2Move.state.endResult.isGameOver).toBe(true);
    expect(p2Move.state.endResult.reason).toBe('opponentScored');
    expect(p2Move.state.endResult.winner).toBe('player2');
    expect(p2Move.state.endResult.isVictory).toBe(false);
  });
});
