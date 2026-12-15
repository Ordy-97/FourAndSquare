import type { PlayerId, Point } from '../grid/index.js';
import { setCell } from '../grid/index.js';
import type { Square } from '../squares/index.js';
import { detectNewSquares, isTiltedAllowed } from '../squares/index.js';
import type { GameState } from '../turn/index.js';
import { getActiveGoldDots } from '../modifiers/index.js';
import { findComboMoves, scanGridSquares, type ScannedSquare } from '../ai/priorities/index.js';

export interface CoachSquareHint {
  readonly point: Point;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly size: number;
}

export interface MissedSquareResult extends CoachSquareHint {
  readonly isNested: boolean;
}

function scanClosableSquares(state: GameState, player: PlayerId) {
  const scanned = scanGridSquares(state.grid, player, state.completedSquares, {
    pointToHit: state.config.pointToHit,
    goldDots: getActiveGoldDots(state),
    allowTilted: isTiltedAllowed(state.config),
    squareSizes: state.config.squareSizes,
  });
  const closables = scanned.filter(
    (sq) => sq.ownedCorners.length === 3 && sq.emptyCorners.length === 1,
  );
  return { scanned, closables };
}

function toCoachHint(sq: ScannedSquare | undefined): CoachSquareHint | null {
  const point = sq?.emptyCorners[0];
  if (!sq || !point) return null;
  return { point, corners: sq.corners, size: sq.size };
}

export function isSquareStrictlyInside(
  inner: { readonly corners: readonly [Point, Point, Point, Point]; readonly size: number },
  outer: Square,
): boolean {
  if (inner.size >= outer.size) return false;
  const minR = Math.min(...outer.corners.map((c) => c.row));
  const maxR = Math.max(...outer.corners.map((c) => c.row));
  const minC = Math.min(...outer.corners.map((c) => c.col));
  const maxC = Math.max(...outer.corners.map((c) => c.col));
  return inner.corners.every(
    (c) => c.row >= minR && c.row <= maxR && c.col >= minC && c.col <= maxC,
  );
}

export function findNestedClosableSquare(
  state: GameState,
  player: PlayerId,
): CoachSquareHint | null {
  if (state.completedSquares.length === 0) return null;
  const { closables } = scanClosableSquares(state, player);
  const nested = closables.find((sq) =>
    state.completedSquares.some((outer) => isSquareStrictlyInside(sq, outer)),
  );
  return toCoachHint(nested);
}

export function findMissedClosableSquare(
  stateBefore: GameState,
  move: Point,
  player: PlayerId,
): MissedSquareResult | null {
  const nextGrid = setCell(stateBefore.grid, move, player);
  const closed = detectNewSquares(nextGrid, move, player, {
    existingSquares: stateBefore.completedSquares,
    pointToHit: stateBefore.config.pointToHit,
    allowTilted: isTiltedAllowed(stateBefore.config),
    squareSizes: stateBefore.config.squareSizes,
  }).filter((sq) => sq.counted !== false);
  if (closed.length > 0) return null;

  const { closables } = scanClosableSquares(stateBefore, player);
  const nested = toCoachHint(
    closables.find((sq) =>
      stateBefore.completedSquares.some((outer) => isSquareStrictlyInside(sq, outer)),
    ),
  );
  if (nested) return { ...nested, isNested: true };

  const regular = toCoachHint(closables[0]);
  return regular ? { ...regular, isNested: false } : null;
}

export function findBigClosableSquare(state: GameState, player: PlayerId): CoachSquareHint | null {
  const { closables } = scanClosableSquares(state, player);
  const big = [...closables].filter((sq) => sq.size >= 2).sort((a, b) => b.size - a.size)[0];
  return toCoachHint(big);
}

export function findComboOpportunity(state: GameState, player: PlayerId): Point | null {
  const { scanned } = scanClosableSquares(state, player);
  const combos = findComboMoves(
    {
      grid: state.grid,
      player,
      completedSquares: state.completedSquares,
      pointToHit: state.config.pointToHit,
    },
    scanned,
  );
  return combos[0] ?? null;
}

export function findOpponentThreats(
  state: GameState,
  opponent: PlayerId = 'player2',
): readonly Point[] {
  const { closables } = scanClosableSquares(state, opponent);
  const seen = new Set<string>();
  const points: Point[] = [];
  for (const sq of closables) {
    const pt = sq.emptyCorners[0];
    if (!pt) continue;
    const key = `${pt.row},${pt.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    points.push(pt);
  }
  return points;
}
