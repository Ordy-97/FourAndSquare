import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../config/index.js';
import { createGrid, getCell } from '../grid/index.js';
import { applyMove } from './applyMove.js';
import { resolveTideStep } from './applyTideStep.js';
import { createGame } from './createGame.js';
import type { GameState } from './types.js';

describe('Turn Engine: tide progression and extinction', () => {
  it('advances tideTurnCount only when hand passes (not on combo)', () => {
    // 7x7 grid with tide every 2 turns
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      modifiers: [{ type: 'tide', everyTurns: 2, warnTurns: 1 }],
      preList: [
        { point: { row: 3, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 4 }, player: 'player1' },
        { point: { row: 4, col: 3 }, player: 'player1' },
      ],
    });

    let game = createGame(config);
    expect(game.tideTurnCount).toBe(0);
    expect(game.tideLevel).toBe(0);

    // Player 1 completes a square at (4,4) -> gets combo extra turn!
    const res1 = applyMove(game, { row: 4, col: 4 });
    game = res1.state;
    expect(res1.extraTurn).toBe(true);
    expect(res1.tideExtinguished).toBe(false);
    // Because extra turn was granted, tide turn does NOT increment!
    expect(game.tideTurnCount).toBe(0);

    // Player 1 plays their extra turn at (2,2) with no square -> hand passes to player 2!
    const res2 = applyMove(game, { row: 2, col: 2 });
    game = res2.state;
    expect(res2.extraTurn).toBe(false);
    expect(game.tideTurnCount).toBe(1);
    expect(game.tideLevel).toBe(0);

    // Player 2 plays at (2,3) with no square -> hand passes, tideTurnCount reaches 2 -> TIDE TRIGGERS!
    const res3 = applyMove(game, { row: 2, col: 3 });
    game = res3.state;
    expect(res3.tideExtinguished).toBe(true);
    expect(game.tideTurnCount).toBe(2);
    expect(game.tideLevel).toBe(1);
    expect(game.submergedDots?.length).toBeGreaterThan(0);

    // Crown 0 cells are now inactive
    expect(getCell(game.grid, { row: 0, col: 0 })).toBe('inactive');
    expect(getCell(game.grid, { row: 6, col: 6 })).toBe('inactive');
  });

  it('tracks previously placed player dots in submergedPlayerDots', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      modifiers: [{ type: 'tide', everyTurns: 1, warnTurns: 1 }],
    });

    let game = createGame(config);
    // Player 1 plays on outer crown at (0, 1)
    const res1 = applyMove(game, { row: 0, col: 1 });
    game = res1.state;

    // Tide triggered because everyTurns = 1
    expect(res1.tideExtinguished).toBe(true);
    expect(game.tideLevel).toBe(1);
    expect(getCell(game.grid, { row: 0, col: 1 })).toBe('inactive');
    expect(game.submergedPlayerDots).toContainEqual({
      point: { row: 0, col: 1 },
      originalOwner: 'player1',
    });
  });

  it('stops tide when remaining grid is 3x3', () => {
    // 5x5 grid: max tide level is 1 (leaving 3x3)
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'tide', everyTurns: 1, warnTurns: 1 }],
    });

    let game = createGame(config);
    // Turn 1: crown 0 extinguished -> leaves 3x3
    game = applyMove(game, { row: 2, col: 2 }).state;
    expect(game.tideLevel).toBe(1);

    // Turn 2: cannot extinguish further (3x3 remaining is floor)
    game = applyMove(game, { row: 2, col: 3 }).state;
    expect(game.tideLevel).toBe(1);
  });

  it('resolveTideStep handles edge cases with undefined fields and without tide', () => {
    const configNoTide = parseLevelConfig({ nbRow: 5, nbCol: 5 });
    const grid = createGrid(5, 5);
    const mockStateNoTide = {
      config: configNoTide,
      grid,
      activePlayer: 'player1' as const,
      movesCount: 0,
      scores: { player1: 0, player2: 0 },
      completedSquares: [],
      endResult: { isGameOver: false },
    } as unknown as GameState;

    const noTideRes = resolveTideStep(mockStateNoTide, grid, false);
    expect(noTideRes.tideExtinguished).toBe(false);

    // State with tide modifier but undefined optional fields
    const configWithTide = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'tide', everyTurns: 5 }],
    });
    const mockStateWithUndefined = {
      config: configWithTide,
      grid,
      activePlayer: 'player1' as const,
      movesCount: 0,
      scores: { player1: 0, player2: 0 },
      completedSquares: [],
      endResult: { isGameOver: false },
    } as unknown as GameState;

    const resUndefined = resolveTideStep(mockStateWithUndefined, grid, false);
    expect(resUndefined.tideTurnCount).toBe(1);
    expect(resUndefined.tideLevel).toBe(0);
    expect(resUndefined.submergedDots).toEqual([]);

    const resExtra = resolveTideStep(mockStateWithUndefined, grid, true);
    expect(resExtra.tideTurnCount).toBe(0);
  });
});
