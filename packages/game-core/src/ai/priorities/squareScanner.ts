import type { Grid, PlayerId, Point } from '../../grid/index.js';
import { createPoint, getCell } from '../../grid/index.js';
import {
  getSquareBasePoints,
  isSquareSizeAllowed,
  MIN_SQUARE_SIZE,
  type SquareSizesConfig,
} from '../../config/index.js';
import type { Square } from '../../squares/index.js';
import { createSquareCorners, makeSquareKey, isPointInSquare } from '../../squares/index.js';
import { scanTiltedSquares } from './scanTiltedSquares.js';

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
  readonly points?: number;
}

export function scanCorners(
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
  const playerCorners: Point[] = [];
  const opponentCorners: Point[] = [];
  const neutralCorners: Point[] = [];
  const empty: Point[] = [];
  const inact: Point[] = [];

  for (const corner of corners) {
    const cell = getCell(grid, corner);
    if (cell === player) {
      playerCorners.push(corner);
    } else if (cell === opponent) {
      opponentCorners.push(corner);
    } else if (cell === 'neutral') {
      neutralCorners.push(corner);
    } else if (cell === 'empty') {
      empty.push(corner);
    } else {
      inact.push(corner);
    }
  }

  const owned =
    opponentCorners.length === 0 ? [...playerCorners, ...neutralCorners] : playerCorners;
  const opp =
    playerCorners.length === 0 && opponentCorners.length > 0
      ? [...opponentCorners, ...neutralCorners]
      : opponentCorners;

  return { owned, opponent: opp, empty, inactive: inact };
}

export interface ScanSquaresOptions {
  readonly pointToHit?: Point | null;
  readonly goldDots?: readonly Point[];
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

interface ScanContext {
  readonly grid: Grid;
  readonly player: PlayerId;
  readonly existingKeys: Set<string>;
  readonly options?: ScanSquaresOptions;
}

function scanAxisCandidate(
  ctx: ScanContext,
  topLeft: Point,
  s: number,
  results: ScannedSquare[],
): void {
  const key = makeSquareKey(topLeft, s);
  if (ctx.existingKeys.has(key)) return;
  const corners = createSquareCorners(topLeft, s);
  const hit = ctx.options?.pointToHit;
  if (hit && !corners.some((p) => p.row === hit.row && p.col === hit.col)) return;
  const { owned, opponent, empty, inactive } = scanCorners(ctx.grid, corners, ctx.player);
  const gold = ctx.options?.goldDots;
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
    points: getSquareBasePoints(s, ctx.options?.squareSizes),
  });
}

export function scanGridSquares(
  grid: Grid,
  player: PlayerId,
  existingSquares: readonly Square[],
  options?: ScanSquaresOptions,
): readonly ScannedSquare[] {
  const existingKeys = new Set(existingSquares.map((sq) => sq.key));
  const results: ScannedSquare[] = [];
  const ctx: ScanContext = { grid, player, existingKeys, options };

  for (let r = 0; r < grid.nbRow; r += 1) {
    for (let c = 0; c < grid.nbCol; c += 1) {
      const topLeft = createPoint(r, c);
      const maxSize = Math.min(grid.nbRow - 1 - r, grid.nbCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxSize; s += 1) {
        if (!isSquareSizeAllowed(s, options?.squareSizes)) continue;
        scanAxisCandidate(ctx, topLeft, s, results);
      }
    }
  }

  if (options?.allowTilted) {
    const tilted = scanTiltedSquares({
      grid,
      player,
      existingKeys,
      scanCornersFn: scanCorners,
      options,
    });
    results.push(...tilted);
  }

  return results;
}
