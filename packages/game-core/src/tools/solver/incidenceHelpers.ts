import { getSquareBasePoints, isSquareSizeAllowed, MIN_SQUARE_SIZE } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createPoint } from '../../grid/index.js';
import {
  createSquareCorners,
  createTiltedSquareCorners,
  makeSquareKey,
  makeTiltedSquareKey,
} from '../../squares/index.js';
import type { CandidateSquare, IncidenceIndex } from './incidenceIndex.js';
import type { OptimalSolverOptions } from './optimalSolver.js';
import type { TargetEvalContext } from './targetEvaluator.js';

export interface SearchCtx {
  readonly index: IncidenceIndex;
  readonly evalCtx: TargetEvalContext;
  readonly k: number;
  readonly maxSolutions: number;
  readonly missing: number[];
  readonly results: (readonly Point[])[];
  readonly chosenPts: Point[];
  readonly orderedIds: readonly number[];
  score: number;
  completedTilted: number;
  completedSize3: number;
  completedCount: number;
}

export function squarePotentialPts(sc: SearchCtx, idx: number, rem: number): number {
  const m = sc.missing[idx] ?? 99;
  return m >= 1 && m <= rem ? (sc.index.squares[idx]?.points ?? 0) : 0;
}

export function updateSquareCompletion(sc: SearchCtx, sq: CandidateSquare, sign: 1 | -1): void {
  sc.score += sign * sq.points;
  sc.completedCount += sign;
  if (sq.isTilted) sc.completedTilted += sign;
  if (sq.isSize3) sc.completedSize3 += sign;
}

export interface SquareDescriptor {
  readonly key: string;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly size: number;
  readonly isTilted: boolean;
}

export function forEachAxisSquare(
  opts: OptimalSolverOptions,
  visit: (desc: SquareDescriptor) => void,
): void {
  const { nbRow, nbCol } = opts.startGrid;
  for (let r = 0; r < nbRow; r += 1) {
    for (let c = 0; c < nbCol; c += 1) {
      const tl = createPoint(r, c);
      const maxS = Math.min(nbRow - 1 - r, nbCol - 1 - c);
      for (let s = MIN_SQUARE_SIZE; s <= maxS; s += 1) {
        if (!isSquareSizeAllowed(s, opts.squareSizes)) continue;
        visit({
          key: makeSquareKey(tl, s),
          corners: createSquareCorners(tl, s),
          size: s,
          isTilted: false,
        });
      }
    }
  }
}

export function forEachTiltedSquare(
  opts: OptimalSolverOptions,
  visit: (desc: SquareDescriptor) => void,
): void {
  const { nbRow, nbCol } = opts.startGrid;
  const maxDim = Math.max(nbRow, nbCol);
  for (let dr = 1; dr < maxDim; dr += 1) {
    for (let dc = 1; dc < maxDim; dc += 1) {
      if (dr + dc >= maxDim) continue;
      for (let r = 0; r + dr + dc < nbRow; r += 1) {
        for (let c = dr; c + dc < nbCol; c += 1) {
          const c0 = createPoint(r, c);
          visit({
            key: makeTiltedSquareKey(c0, dr, dc),
            corners: createTiltedSquareCorners(c0, dr, dc),
            size: Math.round(Math.hypot(dr, dc)),
            isTilted: true,
          });
        }
      }
    }
  }
}

export function computeSquarePointsFromDesc(
  desc: SquareDescriptor,
  opts: OptimalSolverOptions,
  hasGold: boolean,
): number {
  const base = getSquareBasePoints(desc.size, opts.squareSizes);
  return hasGold ? base * 2 : base;
}
