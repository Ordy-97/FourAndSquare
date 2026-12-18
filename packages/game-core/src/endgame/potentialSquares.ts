import type { Grid, PlayerId, Point } from '../grid/index.js';
import { getCell } from '../grid/index.js';
import { isSquareSizeAllowed, MIN_SQUARE_SIZE, type SquareSizesConfig } from '../config/index.js';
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

export interface PotentialSquaresOptions {
  readonly pointToHit?: Point | null;
  readonly squareSizes?: SquareSizesConfig;
}

function normalizePotentialOpts(
  optsOrPoint?: Point | null | PotentialSquaresOptions,
): PotentialSquaresOptions {
  if (!optsOrPoint) return {};
  return 'row' in optsOrPoint ? { pointToHit: optsOrPoint } : optsOrPoint;
}

function hasAliveSquareAt(
  grid: Grid,
  player: PlayerId,
  existingKeys: Set<string>,
  opts: PotentialSquaresOptions,
): boolean {
  const maxRow = grid.nbRow;
  const maxCol = grid.nbCol;
  for (let r = 0; r < maxRow; r += 1) {
    for (let c = 0; c < maxCol; c += 1) {
      const topLeft = createPoint(r, c);
      const maxSize = Math.min(maxRow - 1 - r, maxCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxSize; s += 1) {
        if (!isSquareSizeAllowed(s, opts.squareSizes)) continue;
        if (existingKeys.has(makeSquareKey(topLeft, s))) continue;
        const corners = createSquareCorners(topLeft, s);
        const hit = opts.pointToHit;
        const hasHit = !hit || corners.some((p) => p.row === hit.row && p.col === hit.col);
        if (hasHit && isSquareAliveForPlayer(grid, corners, player)) return true;
      }
    }
  }
  return false;
}

export function hasPotentialSquares(
  grid: Grid,
  player: PlayerId,
  existingSquares: readonly Square[],
  optsOrPoint?: Point | null | PotentialSquaresOptions,
): boolean {
  const opts = normalizePotentialOpts(optsOrPoint);
  const existingKeys = new Set(existingSquares.map((sq) => sq.key));
  return hasAliveSquareAt(grid, player, existingKeys, opts);
}

export function canAnyPlayerFormSquare(
  grid: Grid,
  isSolo: boolean,
  existingSquares: readonly Square[],
  optsOrPoint?: Point | null | PotentialSquaresOptions,
): boolean {
  const p1HasPotential = hasPotentialSquares(grid, 'player1', existingSquares, optsOrPoint);
  if (p1HasPotential) {
    return true;
  }
  if (isSolo) {
    return false;
  }
  return hasPotentialSquares(grid, 'player2', existingSquares, optsOrPoint);
}
