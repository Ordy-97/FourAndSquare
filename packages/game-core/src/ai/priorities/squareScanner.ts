import type { Grid, PlayerId, Point } from '../../grid/index.js';
import { createPoint, getCell } from '../../grid/index.js';
import { MIN_SQUARE_SIZE } from '../../config/index.js';
import type { Square } from '../../squares/index.js';
import { createSquareCorners, makeSquareKey, isPointInSquare } from '../../squares/index.js';

export interface ScannedSquare {
  readonly key: string;
  readonly size: number;
  readonly topLeft: Point;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly ownedCorners: readonly Point[];
  readonly opponentCorners: readonly Point[];
  readonly emptyCorners: readonly Point[];
  readonly inactiveCorners: readonly Point[];
  readonly containsGold?: boolean;
}

function scanCorners(
  grid: Grid,
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): {
  owned: Point[];
  opponent: Point[];
  empty: Point[];
  inactive: Point[];
} {
  const opponent: PlayerId = player === 'player1' ? 'player2' : 'player1';
  const owned: Point[] = [];
  const opp: Point[] = [];
  const empty: Point[] = [];
  const inact: Point[] = [];

  for (const corner of corners) {
    const cell = getCell(grid, corner);
    if (cell === player) {
      owned.push(corner);
    } else if (cell === opponent) {
      opp.push(corner);
    } else if (cell === 'empty') {
      empty.push(corner);
    } else {
      inact.push(corner);
    }
  }

  return { owned, opponent: opp, empty, inactive: inact };
}

export interface ScanSquaresOptions {
  readonly pointToHit?: Point | null;
  readonly goldDots?: readonly Point[];
}

export function scanGridSquares(
  grid: Grid,
  player: PlayerId,
  existingSquares: readonly Square[],
  options?: ScanSquaresOptions,
): readonly ScannedSquare[] {
  const existingKeys = new Set(existingSquares.map((sq) => sq.key));
  const results: ScannedSquare[] = [];
  const hit = options?.pointToHit;
  const gold = options?.goldDots;

  for (let r = 0; r < grid.nbRow; r += 1) {
    for (let c = 0; c < grid.nbCol; c += 1) {
      const topLeft = createPoint(r, c);
      const maxSize = Math.min(grid.nbRow - 1 - r, grid.nbCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxSize; s += 1) {
        const key = makeSquareKey(topLeft, s);
        if (existingKeys.has(key)) continue;
        const corners = createSquareCorners(topLeft, s);
        if (hit && !corners.some((p) => p.row === hit.row && p.col === hit.col)) continue;
        const { owned, opponent, empty, inactive } = scanCorners(grid, corners, player);
        results.push({
          key,
          size: s,
          topLeft,
          corners,
          ownedCorners: owned,
          opponentCorners: opponent,
          emptyCorners: empty,
          inactiveCorners: inactive,
          containsGold: Boolean(gold?.some((g) => isPointInSquare({ topLeft, size: s }, g))),
        });
      }
    }
  }

  return results;
}
