import type { CellState, Grid, Point } from './types.js';
import type { PrePlacedDot } from '../config/index.js';
import { isPointInBounds, pointsEqual } from './point.js';

export function createGrid(
  nbRow: number,
  nbCol: number,
  inactiveDots: readonly Point[] = [],
  preList: readonly PrePlacedDot[] = [],
): Grid {
  const rows: CellState[][] = [];
  for (let r = 0; r < nbRow; r += 1) {
    const row: CellState[] = [];
    for (let c = 0; c < nbCol; c += 1) {
      const point = { row: r, col: c };
      const isInactive = inactiveDots.some((p) => pointsEqual(p, point));
      if (isInactive) {
        row.push('inactive');
      } else {
        const prePlaced = preList.find((p) => pointsEqual(p.point, point));
        row.push(prePlaced ? prePlaced.player : 'empty');
      }
    }
    rows.push(Object.freeze(row) as CellState[]);
  }
  return Object.freeze({
    nbRow,
    nbCol,
    cells: Object.freeze(rows),
  });
}

export function getCell(grid: Grid, point: Point): CellState {
  if (!isPointInBounds(point, grid.nbRow, grid.nbCol)) {
    return 'inactive';
  }
  const row = grid.cells[point.row];
  return row ? (row[point.col] ?? 'inactive') : 'inactive';
}

export function setCell(grid: Grid, point: Point, state: CellState): Grid {
  const newRows = grid.cells.map((row, r) => {
    if (r !== point.row) {
      return row;
    }
    const newRow = [...row];
    newRow[point.col] = state;
    return Object.freeze(newRow);
  });
  return Object.freeze({
    nbRow: grid.nbRow,
    nbCol: grid.nbCol,
    cells: Object.freeze(newRows),
  });
}

export function isCellFree(grid: Grid, point: Point): boolean {
  return isPointInBounds(point, grid.nbRow, grid.nbCol) && getCell(grid, point) === 'empty';
}
