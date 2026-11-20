import type { Grid, Point } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { findClosestIceDot } from '../../modifiers/index.js';
import { scanGridSquares } from '../../ai/priorities/squareScanner.js';

export function filterRelevantCandidateCells(
  free: readonly Point[],
  grid: Grid,
  allowTilted?: boolean,
): readonly Point[] {
  const scanned = scanGridSquares(grid, 'player1', [], { allowTilted });
  const weights = new Map<string, number>();
  for (const sq of scanned) {
    if (sq.ownedCorners.length >= 2) {
      const w = sq.ownedCorners.length >= 3 ? 10 : 1;
      for (const pt of sq.corners) {
        const k = `${pt.row},${pt.col}`;
        weights.set(k, (weights.get(k) ?? 0) + w);
      }
    }
  }
  const candidate =
    weights.size > 0 ? free.filter((p) => (weights.get(`${p.row},${p.col}`) ?? 0) > 0) : free;
  if (candidate.length === 0) return free;
  return [...candidate].sort(
    (a, b) => (weights.get(`${b.row},${b.col}`) ?? 0) - (weights.get(`${a.row},${a.col}`) ?? 0),
  );
}

export function thawIceList(squares: readonly Square[], ice: readonly Point[]): Point[] {
  let currentIce = [...ice];
  for (const sq of squares) {
    if (currentIce.length === 0) break;
    const closest = findClosestIceDot(sq, currentIce);
    if (!closest) break;
    currentIce = currentIce.filter((d) => !(d.row === closest.row && d.col === closest.col));
  }
  return currentIce;
}

export interface CombinationSearchState {
  readonly elements: readonly Point[];
  readonly k: number;
  readonly check: (comb: readonly Point[]) => boolean;
  readonly results: (readonly Point[])[];
}

export function searchCombinations(
  state: CombinationSearchState,
  start: number,
  current: Point[],
): void {
  if (state.results.length >= 10) return;
  if (current.length === state.k) {
    if (state.check(current)) state.results.push([...current]);
    return;
  }
  for (let i = start; i < state.elements.length; i += 1) {
    const el = state.elements[i];
    if (el) {
      current.push(el);
      searchCombinations(state, i + 1, current);
      current.pop();
      if (state.results.length >= 10) return;
    }
  }
}

export function sortCellsByProximity(
  cells: readonly Point[],
  target: Point | null,
): readonly Point[] {
  if (!target) return cells;
  return [...cells].sort((a, b) => {
    const da = Math.abs(a.row - target.row) + Math.abs(a.col - target.col);
    const db = Math.abs(b.row - target.row) + Math.abs(b.col - target.col);
    return da - db;
  });
}
