import type { Point } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { findClosestIceDot } from '../../modifiers/index.js';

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
