import type { Point } from '../../grid/index.js';
import {
  buildIncidenceIndex,
  type CandidateSquare,
  type IncidenceIndex,
} from './incidenceIndex.js';
import type { OptimalSolverOptions } from './optimalSolver.js';
import { findValidPlayOrder } from './playOrderSearch.js';
import type { TargetEvalContext } from './targetEvaluator.js';

interface SearchCtx {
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

function updateSquareCompletion(sc: SearchCtx, sq: CandidateSquare, sign: 1 | -1): void {
  sc.score += sign * sq.points;
  sc.completedCount += sign;
  if (sq.isTilted) sc.completedTilted += sign;
  if (sq.isSize3) sc.completedSize3 += sign;
}

function applyCellPick(sc: SearchCtx, cellIdx: number, delta: -1 | 1): void {
  for (const sqId of sc.index.cellToSquares[cellIdx] ?? []) {
    const sq = sc.index.squares[sqId];
    if (!sq) continue;
    const prev = sc.missing[sqId] ?? 0;
    const next = prev + delta;
    sc.missing[sqId] = next;
    if (prev === 1 && next === 0) updateSquareCompletion(sc, sq, 1);
    else if (prev === 0 && next === 1) updateSquareCompletion(sc, sq, -1);
  }
}

function meetsFinalBounds(sc: SearchCtx): boolean {
  const e = sc.evalCtx;
  if (e.doubleSquare) return sc.completedCount >= 2 * (e.doubleSquareCount ?? 1);
  if (e.shape) {
    const hits = e.shape === 'tilted' ? sc.completedTilted : sc.completedSize3;
    return hits >= (e.shapeCount ?? 1) && sc.score >= Math.max(1, e.target);
  }
  return sc.score >= e.target;
}

function sumLastMoveGains(sc: SearchCtx, list: readonly number[]) {
  const shape = sc.evalCtx.shape;
  let gain = 0;
  let shapeGain = 0;
  let closedNow = 0;
  for (const sqId of list) {
    const sq = sc.missing[sqId] === 1 ? sc.index.squares[sqId] : undefined;
    if (!sq) continue;
    gain += sq.points;
    closedNow += 1;
    if ((shape === 'tilted' && sq.isTilted) || (shape === 'size3' && sq.isSize3)) shapeGain += 1;
  }
  return { gain, shapeGain, closedNow };
}

function canFinishAtLastMove(sc: SearchCtx, list: readonly number[]): boolean {
  const e = sc.evalCtx;
  const { gain, shapeGain, closedNow } = sumLastMoveGains(sc, list);
  if (e.doubleSquare) return sc.completedCount + closedNow >= 2 * (e.doubleSquareCount ?? 1);
  if (e.shape) {
    const hits = (e.shape === 'tilted' ? sc.completedTilted : sc.completedSize3) + shapeGain;
    return hits >= (e.shapeCount ?? 1) && sc.score + gain >= Math.max(1, e.target);
  }
  return sc.score + gain >= e.target;
}

function squarePotentialPts(sc: SearchCtx, idx: number, rem: number): number {
  const m = sc.missing[idx] ?? 99;
  return m >= 1 && m <= rem ? (sc.index.squares[idx]?.points ?? 0) : 0;
}

function hasEnoughPotentialScore(sc: SearchCtx, rem: number): boolean {
  const target = sc.evalCtx.target;
  if (sc.evalCtx.doubleSquare || sc.evalCtx.shape || sc.score >= target) return true;
  let potential = sc.score;
  for (let i = 0; i < sc.index.squares.length; i += 1) {
    potential += squarePotentialPts(sc, i, rem);
    if (potential >= target) return true;
  }
  return false;
}

function canCellHelp(sc: SearchCtx, cellIdx: number, rem: number): boolean {
  const list = sc.index.cellToSquares[cellIdx] ?? [];
  if (list.length === 0) return false;
  return rem === 1
    ? canFinishAtLastMove(sc, list)
    : list.some((id) => (sc.missing[id] ?? 99) <= rem);
}

function recordIfValid(sc: SearchCtx): void {
  if (!meetsFinalBounds(sc)) return;
  const valid = findValidPlayOrder(sc.evalCtx, sc.chosenPts);
  if (valid) sc.results.push(valid);
}

function tryPickAndRecurse(sc: SearchCtx, cellIdx: number, rem: number, nextStart: number): void {
  const pt = canCellHelp(sc, cellIdx, rem) ? sc.index.cells[cellIdx] : undefined;
  if (!pt) return;
  applyCellPick(sc, cellIdx, -1);
  sc.chosenPts.push(pt);
  dfs(sc, nextStart);
  sc.chosenPts.pop();
  applyCellPick(sc, cellIdx, 1);
}

function dfs(sc: SearchCtx, start: number): void {
  const rem = sc.k - sc.chosenPts.length;
  if (sc.results.length >= sc.maxSolutions) return;
  if (rem === 0) return recordIfValid(sc);
  if (rem >= 2 && !hasEnoughPotentialScore(sc, rem)) return;
  for (let i = start; i <= sc.orderedIds.length - rem; i += 1) {
    const cellIdx = sc.orderedIds[i];
    if (cellIdx !== undefined) tryPickAndRecurse(sc, cellIdx, rem, i + 1);
    if (sc.results.length >= sc.maxSolutions) return;
  }
}

export function searchIncidenceAtDepth(params: {
  readonly opts: OptimalSolverOptions;
  readonly evalCtx: TargetEvalContext;
  readonly cells: readonly Point[];
  readonly k: number;
  readonly hitMandatory: boolean;
  readonly maxSolutions: number;
}): (readonly Point[])[] {
  const index = buildIncidenceIndex(params.opts, params.cells);
  const hitPt = params.hitMandatory ? (params.opts.pointToHit ?? null) : null;
  const hitIdx = hitPt
    ? index.cells.findIndex((p) => p.row === hitPt.row && p.col === hitPt.col)
    : -1;
  const orderedIds = index.cells
    .map((_, i) => i)
    .filter((i) => i !== hitIdx && (index.cellToSquares[i]?.length ?? 0) > 0)
    .sort((a, b) => (index.cellToSquares[b]?.length ?? 0) - (index.cellToSquares[a]?.length ?? 0));
  const sc: SearchCtx = {
    index,
    evalCtx: params.evalCtx,
    k: params.k,
    maxSolutions: params.maxSolutions,
    missing: index.squares.map((sq) => sq.missing),
    results: [],
    chosenPts: hitPt && hitIdx >= 0 ? [hitPt] : [],
    orderedIds,
    score: index.baseScore,
    completedTilted: 0,
    completedSize3: 0,
    completedCount: 0,
  };
  if (hitIdx >= 0) applyCellPick(sc, hitIdx, -1);
  dfs(sc, 0);
  if (hitIdx >= 0) applyCellPick(sc, hitIdx, 1);
  return sc.results;
}
