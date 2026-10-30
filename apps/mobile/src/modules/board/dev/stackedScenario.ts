import type { PrePlacedDot } from '@fourandsquare/game-core';
import { createPoint } from '@fourandsquare/game-core';

function p(row: number, col: number, player: 'player1' | 'player2'): PrePlacedDot {
  return { point: createPoint(row, col), player };
}

function build9x9StackedDots(): readonly PrePlacedDot[] {
  return [
    // Player 1: 3x3 block creating four 1x1 squares and one 2x2 square
    p(0, 0, 'player1'),
    p(0, 1, 'player1'),
    p(0, 2, 'player1'),
    p(1, 0, 'player1'),
    p(1, 1, 'player1'),
    p(1, 2, 'player1'),
    p(2, 0, 'player1'),
    p(2, 1, 'player1'),
    p(2, 2, 'player1'),
    // Player 1: size 4 square from (0,0) to (4,4) enclosing interior cells
    p(0, 4, 'player1'),
    p(4, 0, 'player1'),
    p(4, 4, 'player1'),

    // Player 2: size 1 square at (2,3) inside Player 1's size 4 square (contested cell!)
    p(2, 3, 'player2'),
    p(2, 4, 'player2'),
    p(3, 3, 'player2'),
    p(3, 4, 'player2'),

    // Player 2: 3x3 block creating four 1x1 squares and one 2x2 square
    p(5, 5, 'player2'),
    p(5, 6, 'player2'),
    p(5, 7, 'player2'),
    p(6, 5, 'player2'),
    p(6, 6, 'player2'),
    p(6, 7, 'player2'),
    p(7, 5, 'player2'),
    p(7, 6, 'player2'),
    p(7, 7, 'player2'),
    // Player 2: size 3 square from (5,5) to (8,8)
    p(5, 8, 'player2'),
    p(8, 5, 'player2'),
    p(8, 8, 'player2'),
  ];
}

function build8x8StackedDots(): readonly PrePlacedDot[] {
  return [
    p(0, 0, 'player1'),
    p(0, 1, 'player1'),
    p(0, 2, 'player1'),
    p(1, 0, 'player1'),
    p(1, 1, 'player1'),
    p(1, 2, 'player1'),
    p(2, 0, 'player1'),
    p(2, 1, 'player1'),
    p(2, 2, 'player1'),
    p(0, 4, 'player1'),
    p(4, 0, 'player1'),
    p(4, 4, 'player1'),

    p(2, 3, 'player2'),
    p(2, 4, 'player2'),
    p(3, 3, 'player2'),
    p(3, 4, 'player2'),

    p(5, 5, 'player2'),
    p(5, 6, 'player2'),
    p(5, 7, 'player2'),
    p(6, 5, 'player2'),
    p(6, 6, 'player2'),
    p(6, 7, 'player2'),
    p(7, 5, 'player2'),
    p(7, 6, 'player2'),
    p(7, 7, 'player2'),
  ];
}

function build4x4StackedDots(): readonly PrePlacedDot[] {
  return [
    p(0, 0, 'player1'),
    p(0, 1, 'player1'),
    p(1, 0, 'player1'),
    p(1, 1, 'player1'),
    p(0, 2, 'player1'),
    p(1, 2, 'player1'),

    p(2, 1, 'player2'),
    p(2, 2, 'player2'),
    p(3, 1, 'player2'),
    p(3, 2, 'player2'),
    p(2, 3, 'player2'),
    p(3, 3, 'player2'),
  ];
}

export function getStackedScenarioDots(gridSize: number): readonly PrePlacedDot[] {
  if (gridSize <= 4) return build4x4StackedDots();
  if (gridSize <= 8) return build8x8StackedDots();
  return build9x9StackedDots();
}
