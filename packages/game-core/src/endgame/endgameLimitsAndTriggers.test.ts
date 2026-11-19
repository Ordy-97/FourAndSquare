import { describe, expect, it } from 'vitest';
import { createGrid } from '../grid/index.js';
import { parseLevelConfig } from '../config/index.js';
import { evaluateGameOver } from './index.js';

describe('endgame limits and triggers evaluation', () => {
  it('triggers player2 targetScoreReached', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, totalPoint: 2 });
    const grid = createGrid(4, 4);

    const scoreResult = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 2 },
      movesCount: 2,
      completedSquares: [],
      config,
    });
    expect(scoreResult.reason).toBe('targetScoreReached');
    expect(scoreResult.winner).toBe('player2');
  });

  it('triggers movesExhausted and timeExhausted', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, coups: 5, totalTime: 60 });
    const grid = createGrid(4, 4);

    const movesResult = evaluateGameOver({
      grid,
      scores: { player1: 2, player2: 0 },
      movesCount: 5,
      completedSquares: [],
      config,
    });
    expect(movesResult.reason).toBe('movesExhausted');
    expect(movesResult.winner).toBe('player1');

    const timeResult = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 1 },
      movesCount: 2,
      completedSquares: [],
      config,
      elapsedMs: 61_000,
    });
    expect(timeResult.reason).toBe('timeExhausted');
    expect(timeResult.winner).toBe('player2');
  });

  it('triggers opponentScored in noConcede mode', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, victoryCondition: 'noConcede' });
    const grid = createGrid(4, 4);
    const result = evaluateGameOver({
      grid,
      scores: { player1: 1, player2: 1 },
      movesCount: 3,
      completedSquares: [],
      config,
    });
    expect(result.isGameOver).toBe(true);
    expect(result.reason).toBe('opponentScored');
    expect(result.winner).toBe('player2');
    expect(result.isVictory).toBe(false);
  });

  it('evaluates noConcede with totalPoint requirement upon moves exhaustion', () => {
    const config = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      victoryCondition: 'noConcede',
      totalPoint: 3,
      coups: 5,
    });
    const grid = createGrid(4, 4);
    const win = evaluateGameOver({
      grid,
      scores: { player1: 3, player2: 0 },
      movesCount: 5,
      completedSquares: [],
      config,
    });
    expect(win.isVictory).toBe(true);
    expect(win.winner).toBe('player1');

    const fail = evaluateGameOver({
      grid,
      scores: { player1: 1, player2: 0 },
      movesCount: 5,
      completedSquares: [],
      config,
    });
    expect(fail.isVictory).toBe(false);
    expect(fail.winner).toBeNull();
  });

  it('triggers targetScoreReached on capture objective for player1 and player2', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      objective: { type: 'capture', goldCount: 2 },
      modifiers: [
        {
          type: 'gold',
          dots: [
            { row: 1, col: 1 },
            { row: 2, col: 2 },
          ],
        },
      ],
    });
    const grid = createGrid(5, 5);

    const p1Win = evaluateGameOver({
      grid,
      scores: { player1: 4, player2: 0 },
      movesCount: 8,
      completedSquares: [],
      config,
      capturedGold: {
        player1: [
          { row: 1, col: 1 },
          { row: 2, col: 2 },
        ],
        player2: [],
      },
    });
    expect(p1Win.isGameOver).toBe(true);
    expect(p1Win.reason).toBe('targetScoreReached');
    expect(p1Win.winner).toBe('player1');
    expect(p1Win.isVictory).toBe(true);

    const p2Win = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 4 },
      movesCount: 8,
      completedSquares: [],
      config,
      capturedGold: {
        player1: [],
        player2: [
          { row: 1, col: 1 },
          { row: 2, col: 2 },
        ],
      },
    });
    expect(p2Win.isGameOver).toBe(true);
    expect(p2Win.reason).toBe('targetScoreReached');
    expect(p2Win.winner).toBe('player2');
    expect(p2Win.isVictory).toBe(false);
  });
});
