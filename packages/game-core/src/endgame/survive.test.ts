import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../config/index.js';
import { createGrid } from '../grid/index.js';
import { evaluateGameOver } from './evaluator.js';
import { resolveWinner } from './winnerResolver.js';

describe('Endgame: survive objective & victory condition', () => {
  it('triggers defeat immediately if player2 scores during survive objective', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'survive',
      objective: { type: 'survive', turns: 5 },
      coups: 5,
    });
    const grid = createGrid(7, 7);
    const result = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 1 },
      movesCount: 2,
      completedSquares: [],
      config,
    });

    expect(result.isGameOver).toBe(true);
    expect(result.reason).toBe('opponentScored');
    expect(result.winner).toBe('player2');
    expect(result.isVictory).toBe(false);
  });

  it('triggers victory when player survives target turns without opponent scoring', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'survive',
      objective: { type: 'survive', turns: 5 },
      coups: 5,
    });
    const grid = createGrid(7, 7);
    const result = evaluateGameOver({
      grid,
      scores: { player1: 1, player2: 0 },
      movesCount: 5,
      completedSquares: [],
      config,
    });

    expect(result.isGameOver).toBe(true);
    expect(result.reason).toBe('targetScoreReached');
    expect(result.winner).toBe('player1');
    expect(result.isVictory).toBe(true);
  });

  it('keeps game ongoing when player moves < target turns and player2 has 0 squares', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'survive',
      objective: { type: 'survive', turns: 5 },
      coups: 5,
    });
    const grid = createGrid(7, 7);
    const result = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 0 },
      movesCount: 3,
      completedSquares: [],
      config,
    });

    expect(result.isGameOver).toBe(false);
  });

  it('resolveWinner resolves survive conditions correctly', () => {
    const configSurvive = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'survive',
    });
    const grid = createGrid(7, 7);

    // Defeat if player2 scored
    const resDefeat = resolveWinner({ player1: 0, player2: 1 }, configSurvive, grid);
    expect(resDefeat.isVictory).toBe(false);
    expect(resDefeat.winner).toBe('player2');

    // Victory if player2 has 0
    const resVictory = resolveWinner({ player1: 0, player2: 0 }, configSurvive, grid);
    expect(resVictory.isVictory).toBe(true);
    expect(resVictory.winner).toBe('player1');

    // noConcede with totalPoint > 0 when not reached
    const configNoConcedeWithTarget = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      victoryCondition: 'noConcede',
      totalPoint: 3,
    });
    const resTargetNotReached = resolveWinner(
      { player1: 2, player2: 0 },
      configNoConcedeWithTarget,
      grid,
    );
    expect(resTargetNotReached.isVictory).toBe(false);
    expect(resTargetNotReached.winner).toBeNull();
  });
});
