import { describe, expect, it } from 'vitest';
import { createGrid, createPoint, setCell } from '../grid/index.js';
import { createSquare, detectNewSquares, makeSquareKey, squareContainsCorner } from './index.js';

describe('square detection', () => {
  it('detects 1x1 square when 4th corner is placed', () => {
    let grid = createGrid(3, 3);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player1');
    grid = setCell(grid, createPoint(1, 0), 'player1');
    grid = setCell(grid, createPoint(1, 1), 'player1');

    const squares = detectNewSquares(grid, createPoint(1, 1), 'player1');
    expect(squares).toHaveLength(1);
    expect(squares[0]?.size).toBe(1);
    expect(squares[0]?.key).toBe('0,0:1');
  });

  it('detects large 2x2 square', () => {
    let grid = createGrid(4, 4);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 2), 'player1');
    grid = setCell(grid, createPoint(2, 0), 'player1');
    grid = setCell(grid, createPoint(2, 2), 'player1');

    const squares = detectNewSquares(grid, createPoint(2, 2), 'player1');
    expect(squares).toHaveLength(1);
    expect(squares[0]?.size).toBe(2);
    expect(squares[0]?.key).toBe('0,0:2');
  });

  it('detects double square with a single placed point', () => {
    let grid = createGrid(3, 3);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player1');
    grid = setCell(grid, createPoint(1, 0), 'player1');
    grid = setCell(grid, createPoint(0, 2), 'player1');
    grid = setCell(grid, createPoint(1, 2), 'player1');
    grid = setCell(grid, createPoint(1, 1), 'player1');

    const squares = detectNewSquares(grid, createPoint(1, 1), 'player1');
    expect(squares).toHaveLength(2);
  });

  it('blocks square when an opponent occupies a corner', () => {
    let grid = createGrid(3, 3);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player2');
    grid = setCell(grid, createPoint(1, 0), 'player1');
    grid = setCell(grid, createPoint(1, 1), 'player1');

    const squares = detectNewSquares(grid, createPoint(1, 1), 'player1');
    expect(squares).toHaveLength(0);
  });

  it('respects pointToHit constraint', () => {
    let grid = createGrid(4, 4);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player1');
    grid = setCell(grid, createPoint(1, 0), 'player1');
    grid = setCell(grid, createPoint(1, 1), 'player1');

    const hitPoint = createPoint(0, 0);
    const missedPoint = createPoint(3, 3);

    const hitSquares = detectNewSquares(grid, createPoint(1, 1), 'player1', {
      pointToHit: hitPoint,
    });
    expect(hitSquares).toHaveLength(1);

    const missedSquares = detectNewSquares(grid, createPoint(1, 1), 'player1', {
      pointToHit: missedPoint,
    });
    expect(missedSquares).toHaveLength(0);
  });

  it('checks squareContainsCorner and makeSquareKey utilities', () => {
    const key = makeSquareKey(createPoint(1, 2), 3);
    expect(key).toBe('1,2:3');
    const square = createSquare(createPoint(0, 0), 2, 'player1');
    expect(squareContainsCorner(square, createPoint(0, 2))).toBe(true);
    expect(squareContainsCorner(square, createPoint(1, 1))).toBe(false);
  });
});
