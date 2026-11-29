import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame, applyMove } from '../turn/index.js';

describe('Double Square Objective', () => {
  it('detects two squares completed in a single move and awards extra turn', () => {
    // 2 adjacent 1x1 squares sharing (0,1) and (1,1)
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: true,
      doubleSquare: { count: 1 },
      preList: [
        { point: createPoint(0, 0), player: 'player1' as const },
        { point: createPoint(1, 0), player: 'player1' as const },
        { point: createPoint(0, 1), player: 'player1' as const },
        { point: createPoint(0, 2), player: 'player1' as const },
        { point: createPoint(1, 2), player: 'player1' as const },
      ],
    };
    const game = createGame(config);
    expect(game.completedSquares).toHaveLength(0);
    expect(game.doubleSquareMoves?.player1).toBe(0);

    const res = applyMove(game, createPoint(1, 1));
    expect(res.newSquares).toHaveLength(2);
    expect(res.state.doubleSquareMoves?.player1).toBe(1);
    expect(res.state.scores.player1).toBe(2);
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.winner).toBe('player1');
    expect(res.state.endResult.isVictory).toBe(true);
  });

  it('triggers opponent victory when player2 scores double square in duel', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: false,
      doubleSquare: { count: 1 },
      preList: [
        { point: createPoint(0, 0), player: 'player2' as const },
        { point: createPoint(1, 0), player: 'player2' as const },
        { point: createPoint(0, 1), player: 'player2' as const },
        { point: createPoint(0, 2), player: 'player2' as const },
        { point: createPoint(1, 2), player: 'player2' as const },
      ],
    };
    const game = createGame(config);
    const p1 = applyMove(game, createPoint(5, 5));
    const p2 = applyMove(p1.state, createPoint(1, 1));
    expect(p2.state.endResult.isGameOver).toBe(true);
    expect(p2.state.endResult.winner).toBe('player2');
    expect(p2.state.endResult.isVictory).toBe(false);
  });

  it('triggers victory using custom objective schema format', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: true,
      objective: { type: 'doubleSquare' as const, count: 1 },
      preList: [
        { point: createPoint(0, 0), player: 'player1' as const },
        { point: createPoint(1, 0), player: 'player1' as const },
        { point: createPoint(0, 1), player: 'player1' as const },
        { point: createPoint(0, 2), player: 'player1' as const },
        { point: createPoint(1, 2), player: 'player1' as const },
      ],
    };
    const game = createGame(config);
    const res = applyMove(game, createPoint(1, 1));
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.isVictory).toBe(true);
  });
});
