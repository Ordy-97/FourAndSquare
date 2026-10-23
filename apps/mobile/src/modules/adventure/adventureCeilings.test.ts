import { describe, expect, it } from 'vitest';
import {
  applyMove,
  createGame,
  detectNewSquares,
  getResult,
  legalMoves,
  setCell,
} from '@fourandsquare/game-core';
import chapter2Data from './data/chapter-2.json';
import { adventureLevelSchema } from './model/schema.js';

describe('Adventure Ceilings & Limits (Levels 7, 9, 10)', () => {
  it('Level 7: exceeding 25 coups causes defeat (movesExhausted)', () => {
    const rawLevel7 = chapter2Data.levels.find((l) => l.number === 7);
    if (!rawLevel7) throw new Error('Missing level 7');
    const level7 = adventureLevelSchema.parse(rawLevel7);

    expect(level7.config.coups).toBe(25);

    // Human plays the 25th move when opponent is in the lead (0 vs 1)
    const baseGame = createGame(level7.config);
    const gameAt24 = {
      ...baseGame,
      movesCount: 24,
      scores: { player1: 0, player2: 1 },
      activePlayer: 'player1' as const,
    };

    const res = applyMove(gameAt24, { row: 3, col: 3 });

    expect(res.state.movesCount).toBe(25);
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.reason).toBe('movesExhausted');
    expect(res.state.endResult.winner).toBe('player2');
    expect(res.state.endResult.isVictory).toBe(false);
  });

  it('Level 9: exceeding 60 seconds causes defeat (timeExhausted)', () => {
    const rawLevel9 = chapter2Data.levels.find((l) => l.number === 9);
    if (!rawLevel9) throw new Error('Missing level 9');
    const level9 = adventureLevelSchema.parse(rawLevel9);

    expect(level9.config.totalTime).toBe(60);

    const game = createGame(level9.config);
    // Under 60s: not game over
    const underLimit = getResult(game, 30_000);
    expect(underLimit).toBeNull();

    // At 60s (60,000 ms): time exhausted defeat
    const atLimit = getResult(game, 60_000);
    expect(atLimit).not.toBeNull();
    expect(atLimit?.isGameOver).toBe(true);
    expect(atLimit?.reason).toBe('timeExhausted');
    expect(atLimit?.isVictory).toBe(false);
  });

  it('Level 10: exceeding 5 coups causes defeat (movesExhausted)', () => {
    const rawLevel10 = chapter2Data.levels.find((l) => l.number === 10);
    if (!rawLevel10) throw new Error('Missing level 10');
    const level10 = adventureLevelSchema.parse(rawLevel10);

    expect(level10.config.coups).toBe(5);

    let game = createGame(level10.config);
    // Play 5 human moves away from pre-placed points without forming squares
    while (game.movesCount < 5 && !game.endResult.isGameOver) {
      const moves = legalMoves(game);
      const safeMove =
        moves.find((m) => {
          const nextGrid = setCell(game.grid, m, game.activePlayer);
          return detectNewSquares(nextGrid, m, game.activePlayer).length === 0;
        }) ?? moves[0];
      if (!safeMove) break;
      game = applyMove(game, safeMove).state;
    }

    expect(game.movesCount).toBe(5);
    expect(game.endResult.isGameOver).toBe(true);
    expect(game.endResult.reason).toBe('movesExhausted');
    expect(game.endResult.isVictory).toBe(false);
  });
});
