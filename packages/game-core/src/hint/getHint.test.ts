import { describe, expect, it } from 'vitest';
import { createGame, applyMove } from '../turn/index.js';
import { createPoint } from '../grid/index.js';
import { parseLevelConfig } from '../config/index.js';
import { getHint } from './getHint.js';

describe('getHint', () => {
  it('build intent on empty grid returns 1x1 corner near center', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true });
    const game = createGame(config);

    const hint = getHint(game, 'player1', 'build');
    expect(hint).not.toBeNull();
    expect(hint?.reason).toBe('build');
    // Center of 4x4 is (1.5, 1.5). Near center is row 1 or 2, col 1 or 2.
    expect(hint?.point.row).toBeGreaterThanOrEqual(1);
    expect(hint?.point.row).toBeLessThanOrEqual(2);
    expect(hint?.point.col).toBeGreaterThanOrEqual(1);
    expect(hint?.point.col).toBeLessThanOrEqual(2);
  });

  it('build intent continues building square having the most owned points', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true });
    let game = createGame(config);

    // Place 2 dots forming side of a 1x1 square
    game = applyMove(game, createPoint(1, 1), 0).state;
    game = applyMove(game, createPoint(1, 2), 0).state;

    const hint = getHint(game, 'player1', 'build');
    expect(hint).not.toBeNull();
    expect(hint?.reason).toBe('build');
    // Expected next corner is (2, 1) or (2, 2)
    expect(hint?.point.row).toBe(2);
    expect([1, 2]).toContain(hint?.point.col);
  });

  it('complete intent returns winning move closing a square, or null if none', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true });
    let game = createGame(config);

    // Place 3 corners of square at (1,1), (1,2), (2,1)
    game = applyMove(game, createPoint(1, 1), 0).state;
    game = applyMove(game, createPoint(1, 2), 0).state;
    game = applyMove(game, createPoint(2, 1), 0).state;

    const hint = getHint(game, 'player1', 'complete');
    expect(hint).toEqual({ point: createPoint(2, 2), reason: 'complete' });

    // For player2, complete returns null
    expect(getHint(game, 'player2', 'complete')).toBeNull();
  });

  it('block intent returns 4th corner of opponent 3-point square, or null', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, only: false });
    let game = createGame(config);

    // Moves by player1 and player2
    game = applyMove(game, createPoint(0, 0), 0).state; // p1
    game = applyMove(game, createPoint(1, 1), 0).state; // p2
    game = applyMove(game, createPoint(0, 1), 0).state; // p1
    game = applyMove(game, createPoint(1, 2), 0).state; // p2
    game = applyMove(game, createPoint(3, 3), 0).state; // p1
    game = applyMove(game, createPoint(2, 1), 0).state; // p2 has (1,1), (1,2), (2,1)

    const blockHint = getHint(game, 'player1', 'block');
    expect(blockHint).toEqual({ point: createPoint(2, 2), reason: 'block' });

    // Player 1 has (0,0), (0,1), (3,3) - no 3-point square for p1
    expect(getHint(game, 'player2', 'block')).toBeNull();
  });

  it('chain intent returns combo move or null', () => {
    const config = parseLevelConfig({ nbRow: 5, nbCol: 5 });
    const game = createGame(config);
    expect(getHint(game, 'player1', 'chain')).toBeNull();
  });

  it('best intent returns hard AI move', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4 });
    const game = createGame(config);
    const hint = getHint(game, 'player1', 'best');
    expect(hint).not.toBeNull();
    expect(hint?.reason).toBe('best');
  });

  it('fork intent returns a move that creates two threats at once', () => {
    const config = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true });
    let game = createGame(config);
    // Square 1 has (0,0) and (0,1). Square 2 has (2,0) and (2,1).
    // Both squares share empty corners at (1,0) and (1,1).
    game = applyMove(game, createPoint(0, 0), 0).state;
    game = applyMove(game, createPoint(0, 1), 0).state;
    game = applyMove(game, createPoint(2, 0), 0).state;
    game = applyMove(game, createPoint(2, 1), 0).state;

    const hint = getHint(game, 'player1', 'fork');
    expect(hint).not.toBeNull();
    expect(hint?.reason).toBe('fork');
    expect(hint?.point.row).toBe(1);
    expect([0, 1]).toContain(hint?.point.col);
  });

  it('returns null when game is over', () => {
    const config = parseLevelConfig({ nbRow: 3, nbCol: 3, totalPoint: 1, only: true });
    let game = createGame(config);
    game = applyMove(game, createPoint(0, 0), 0).state;
    game = applyMove(game, createPoint(0, 1), 0).state;
    game = applyMove(game, createPoint(1, 0), 0).state;
    game = applyMove(game, createPoint(1, 1), 0).state;
    expect(game.endResult.isGameOver).toBe(true);

    expect(getHint(game, 'player1', 'build')).toBeNull();
  });
});
