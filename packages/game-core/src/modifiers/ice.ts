import type { LevelConfig } from '../config/index.js';
import type { Grid, PlayerId, Point } from '../grid/index.js';
import { getCell, isPointInBounds, pointsEqual, setCell } from '../grid/index.js';
import { MIN_SQUARE_SIZE } from '../config/constants.js';
import type { Square } from '../squares/index.js';

export function getIceDots(config: LevelConfig): readonly Point[] {
  const result: Point[] = [];
  for (const mod of config.modifiers ?? []) {
    if (mod.type === 'ice' && Array.isArray(mod.dots)) {
      result.push(...mod.dots);
    }
  }
  return Object.freeze(result);
}

export function findClosestIceDot(square: Square, iceDots: readonly Point[]): Point | null {
  if (iceDots.length === 0) return null;
  const centerRow = square.topLeft.row + square.size / 2;
  const centerCol = square.topLeft.col + square.size / 2;
  let bestDot = iceDots[0] ?? null;
  let bestDist = Number.POSITIVE_INFINITY;

  for (const dot of iceDots) {
    const dist = (dot.row - centerRow) ** 2 + (dot.col - centerCol) ** 2;
    if (
      dist < bestDist ||
      (dist === bestDist &&
        bestDot &&
        (dot.row < bestDot.row || (dot.row === bestDot.row && dot.col < bestDot.col)))
    ) {
      bestDist = dist;
      bestDot = dot;
    }
  }
  return bestDot;
}

function evaluateCorner(grid: Grid, p: Point, player: PlayerId): number | null {
  if (!isPointInBounds(p, grid.nbRow, grid.nbCol)) return null;
  const cell = getCell(grid, p);
  if (cell === player) return 1;
  if (cell === 'empty') return 0;
  return null;
}

function scoreSquareWithCorners(
  grid: Grid,
  corners: readonly [Point, Point],
  player: PlayerId,
): number {
  const c1 = evaluateCorner(grid, corners[0], player);
  const c2 = evaluateCorner(grid, corners[1], player);
  if (c1 === null || c2 === null) return 0;
  const owned = c1 + c2;
  return owned === 2 ? 10 : owned === 1 ? 5 : 2;
}

export function scoreIceDotForPlayer(grid: Grid, player: PlayerId, dot: Point): number {
  let totalScore = 0;
  const maxDelta = Math.min(grid.nbRow, grid.nbCol);
  for (let s = MIN_SQUARE_SIZE; s < maxDelta; s += 1) {
    const offsets: readonly [number, number][] = [
      [0, 0],
      [-s, 0],
      [0, -s],
      [-s, -s],
    ];
    for (const [dr, dc] of offsets) {
      const tl = { row: dot.row + dr, col: dot.col + dc };
      if (!isPointInBounds(tl, grid.nbRow - s, grid.nbCol - s)) continue;
      const tr = { row: tl.row, col: tl.col + s };
      const bl = { row: tl.row + s, col: tl.col };
      const br = { row: tl.row + s, col: tl.col + s };
      const otherThree = [tl, tr, bl, br].filter((p) => !pointsEqual(p, dot)) as [
        Point,
        Point,
        Point,
      ];
      const c0 = evaluateCorner(grid, otherThree[0], player);
      if (c0 === null) continue;
      const restScore = scoreSquareWithCorners(grid, [otherThree[1], otherThree[2]], player);
      if (restScore > 0) totalScore += (c0 === 1 ? 3 : 1) * restScore;
    }
  }
  return totalScore;
}

export interface ChooseThawParams {
  readonly grid: Grid;
  readonly player: PlayerId;
  readonly square: Square;
  readonly iceDots: readonly Point[];
  readonly aiLevel?: number;
}

export function chooseIceDotToThaw(params: ChooseThawParams): Point | null {
  const { grid, player, square, iceDots, aiLevel } = params;
  if (iceDots.length === 0) return null;
  if (!aiLevel || aiLevel < 5) {
    return findClosestIceDot(square, iceDots);
  }
  let bestDot = iceDots[0] ?? null;
  let bestScore = -1;

  for (const dot of iceDots) {
    const score = scoreIceDotForPlayer(grid, player, dot);
    if (score > bestScore) {
      bestScore = score;
      bestDot = dot;
    }
  }
  return bestDot;
}

export function thawIceDot(
  grid: Grid,
  iceDots: readonly Point[],
  dotToThaw: Point,
): { nextGrid: Grid; nextIceDots: readonly Point[] } {
  const nextGrid = setCell(grid, dotToThaw, 'empty');
  const nextIceDots = Object.freeze(iceDots.filter((d) => !pointsEqual(d, dotToThaw)));
  return { nextGrid, nextIceDots };
}
