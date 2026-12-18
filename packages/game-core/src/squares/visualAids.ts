import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createPoint, getCell, pointToKey } from '../grid/index.js';
import { isSquareSizeAllowed, MIN_SQUARE_SIZE } from '../config/index.js';
import type { GameState } from '../turn/types.js';
import { makeSquareKey } from './squareUtils.js';

export type VisualAid = readonly [Point, Point];

interface AidScanContext {
  readonly grid: Grid;
  readonly player: PlayerId;
  readonly opponent: PlayerId;
  readonly pairsMap: Map<string, VisualAid>;
}

const SQUARE_EDGES: readonly (readonly [number, number])[] = [
  [0, 1], // top: TL -> TR
  [2, 3], // bottom: BL -> BR
  [0, 2], // left: TL -> BL
  [1, 3], // right: TR -> BR
];

function isPairOrdered(p1: Point, p2: Point): boolean {
  if (p1.row !== p2.row) return p1.row < p2.row;
  return p1.col < p2.col;
}

function normalizePair(p1: Point, p2: Point): VisualAid {
  return isPairOrdered(p1, p2) ? [p1, p2] : [p2, p1];
}

function makePairKey(pair: VisualAid): string {
  return `${pointToKey(pair[0])}:${pointToKey(pair[1])}`;
}

function getCorners(r: number, c: number, s: number): readonly [Point, Point, Point, Point] {
  return [
    createPoint(r, c),
    createPoint(r, c + s),
    createPoint(r + s, c),
    createPoint(r + s, c + s),
  ];
}

function isSquareBlocked(
  grid: Grid,
  corners: readonly [Point, Point, Point, Point],
  opponent: PlayerId,
): boolean {
  return corners.some((pt) => {
    const cell = getCell(grid, pt);
    return cell === opponent || cell === 'inactive';
  });
}

function isIntermediateBlocked(grid: Grid, p1: Point, p2: Point, opponent: PlayerId): boolean {
  if (p1.row === p2.row) {
    const minCol = Math.min(p1.col, p2.col);
    const maxCol = Math.max(p1.col, p2.col);
    for (let c = minCol + 1; c < maxCol; c += 1) {
      const cell = getCell(grid, createPoint(p1.row, c));
      if (cell === opponent || cell === 'inactive') return true;
    }
    return false;
  }
  if (p1.col === p2.col) {
    const minRow = Math.min(p1.row, p2.row);
    const maxRow = Math.max(p1.row, p2.row);
    for (let r = minRow + 1; r < maxRow; r += 1) {
      const cell = getCell(grid, createPoint(r, p1.col));
      if (cell === opponent || cell === 'inactive') return true;
    }
    return false;
  }
  return true;
}

function collectEdgePairs(
  ctx: AidScanContext,
  corners: readonly [Point, Point, Point, Point],
): void {
  for (const [i, j] of SQUARE_EDGES) {
    const p1 = corners[i];
    const p2 = corners[j];
    if (p1 && p2 && getCell(ctx.grid, p1) === ctx.player && getCell(ctx.grid, p2) === ctx.player) {
      if (!isIntermediateBlocked(ctx.grid, p1, p2, ctx.opponent)) {
        const pair = normalizePair(p1, p2);
        const key = makePairKey(pair);
        if (!ctx.pairsMap.has(key)) {
          ctx.pairsMap.set(key, pair);
        }
      }
    }
  }
}

function getCompletedPairKeys(
  completedSquares: readonly { readonly corners: readonly Point[] }[],
): Set<string> {
  const keys = new Set<string>();
  for (const sq of completedSquares) {
    for (const [i, j] of SQUARE_EDGES) {
      const c1 = sq.corners[i];
      const c2 = sq.corners[j];
      if (c1 && c2) {
        keys.add(makePairKey(normalizePair(c1, c2)));
      }
    }
  }
  return keys;
}

export function getVisualAids(state: GameState, player: PlayerId): readonly VisualAid[] {
  const { grid, config, completedSquares } = state;
  const opponent: PlayerId = player === 'player1' ? 'player2' : 'player1';
  const completedKeys = new Set(completedSquares.map((sq) => sq.key));
  const completedPairKeys = getCompletedPairKeys(completedSquares);
  const pairsMap = new Map<string, VisualAid>();
  const scanCtx: AidScanContext = { grid, player, opponent, pairsMap };
  const maxSize = Math.min(grid.nbRow, grid.nbCol);

  for (let s = MIN_SQUARE_SIZE; s < maxSize; s += 1) {
    if (!isSquareSizeAllowed(s, config.squareSizes)) continue;
    for (let r = 0; r <= grid.nbRow - 1 - s; r += 1) {
      for (let c = 0; c <= grid.nbCol - 1 - s; c += 1) {
        if (completedKeys.has(makeSquareKey(createPoint(r, c), s))) continue;
        const corners = getCorners(r, c, s);
        if (
          config.pointToHit &&
          !corners.some(
            (pt) => pt.row === config.pointToHit?.row && pt.col === config.pointToHit?.col,
          )
        ) {
          continue;
        }
        if (isSquareBlocked(grid, corners, opponent)) continue;
        collectEdgePairs(scanCtx, corners);
      }
    }
  }

  const result = Array.from(pairsMap.values()).filter(
    (pair) => !completedPairKeys.has(makePairKey(pair)),
  );
  result.sort(
    (a, b) =>
      a[0].row - b[0].row || a[0].col - b[0].col || a[1].row - b[1].row || a[1].col - b[1].col,
  );
  return Object.freeze(result);
}
