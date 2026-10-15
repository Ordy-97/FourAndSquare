import { describe, expect, it } from 'vitest';
import { createGrid, createPoint, setCell } from '../grid/index.js';
import { parseLevelConfig } from '../config/index.js';
import {
  canAnyPlayerFormSquare,
  evaluateGameOver,
  hasPotentialSquares,
  isGridFull,
} from './index.js';

describe('endgame grid full and FAT evaluation', () => {
  it('detects grid is full and awards win to higher score', () => {
    let grid = createGrid(1, 2);
    expect(isGridFull(grid)).toBe(false);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player2');
    expect(isGridFull(grid)).toBe(true);

    const config = parseLevelConfig({ nbRow: 1, nbCol: 2 });
    const result = evaluateGameOver({
      grid,
      scores: { player1: 1, player2: 3 },
      movesCount: 2,
      completedSquares: [],
      config,
    });
    expect(result.isGameOver).toBe(true);
    expect(result.winner).toBe('player2');
    expect(result.isVictory).toBe(false);
  });

  it('triggers early stop and checks canAnyPlayerFormSquare in solo', () => {
    let grid = createGrid(2, 2);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(1, 1), 'player2');

    expect(hasPotentialSquares(grid, 'player1', [])).toBe(false);
    expect(canAnyPlayerFormSquare(grid, true, [])).toBe(false);

    const config = parseLevelConfig({ nbRow: 2, nbCol: 2, only: true });
    const result = evaluateGameOver({
      grid,
      scores: { player1: 0, player2: 0 },
      movesCount: 2,
      completedSquares: [],
      config,
    });
    expect(result.isGameOver).toBe(true);
    expect(result.winner).toBeNull();
    expect(result.isVictory).toBe(false);
  });

  it('stops game in FAT mode when player2 reaches 3 squares', () => {
    const config = parseLevelConfig({ nbRow: 5, nbCol: 5, mode: 'fat' });
    const grid = createGrid(5, 5);

    const result = evaluateGameOver({
      grid,
      scores: { player1: 1, player2: 3 },
      movesCount: 5,
      completedSquares: [],
      config,
    });
    expect(result.isGameOver).toBe(true);
    expect(result.reason).toBe('fatReached');
    expect(result.winner).toBe('player2');
    expect(result.isVictory).toBe(false);
  });
});
