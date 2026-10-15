import type { Grid, PlayerId, Point } from '../grid/index.js';
import { getCell } from '../grid/index.js';
import { MIN_SQUARE_SIZE } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { createPoint } from '../grid/index.js';
import { createSquareCorners, makeSquareKey } from '../squares/index.js';

function isSquareAliveForPlayer(
  grid: Grid,
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): boolean {
  const opponent: PlayerId = player === 'player1' ? 'player2' : 'player1';
  let hasUnfilledCorner = false;
  for (const corner of corners) {
    const cell = getCell(grid, corner);
    if (cell === 'inactive' || cell === opponent) {
      return false;
    }
    if (cell === 'empty') {
      hasUnfilledCorner = true;
    }
  }
  return hasUnfilledCorner;
}

export function hasPotentialSquares(
  grid: Grid,
  player: PlayerId,
  existingSquares: readonly Square[],
  pointToHit?: Point | null,
): boolean {
  const existingKeys = new Set(existingSquares.map((sq) => sq.key));
  const maxRow = grid.nbRow;
  const maxCol = grid.nbCol;

  for (let r = 0; r < maxRow; r += 1) {
    for (let c = 0; c < maxCol; c += 1) {
      const topLeft = createPoint(r, c);
      const maxPossibleSize = Math.min(maxRow - 1 - r, maxCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxPossibleSize; s += 1) {
        const key = makeSquareKey(topLeft, s);
        if (!existingKeys.has(key)) {
          const corners = createSquareCorners(topLeft, s);
          const containsTarget =
            !pointToHit ||
            corners.some((p) => p.row === pointToHit.row && p.col === pointToHit.col);
          if (containsTarget && isSquareAliveForPlayer(grid, corners, player)) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

export function canAnyPlayerFormSquare(
  grid: Grid,
  isSolo: boolean,
  existingSquares: readonly Square[],
  pointToHit?: Point | null,
): boolean {
  const p1HasPotential = hasPotentialSquares(grid, 'player1', existingSquares, pointToHit);
  if (p1HasPotential) {
    return true;
  }
  if (isSolo) {
    return false;
  }
  return hasPotentialSquares(grid, 'player2', existingSquares, pointToHit);
}
