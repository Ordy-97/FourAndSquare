import type { Square } from './types.js';

export type CellOwner = 'none' | 'player1' | 'player2' | 'both';
export type CellOwnershipGrid = readonly (readonly CellOwner[])[];

export interface CellOwnershipInput {
  readonly grid: { readonly nbRow: number; readonly nbCol: number };
  readonly completedSquares: readonly Square[];
}

function resolveOwner(hasP1: boolean, hasP2: boolean): CellOwner {
  if (hasP1 && hasP2) return 'both';
  if (hasP1) return 'player1';
  if (hasP2) return 'player2';
  return 'none';
}

interface GridDimensions {
  readonly nbCellRows: number;
  readonly nbCellCols: number;
}

function markSquareCells(sq: Square, target: boolean[][], dims: GridDimensions): void {
  const startR = Math.max(0, sq.topLeft.row);
  const endR = Math.min(dims.nbCellRows, sq.topLeft.row + sq.size);
  const startC = Math.max(0, sq.topLeft.col);
  const endC = Math.min(dims.nbCellCols, sq.topLeft.col + sq.size);

  for (let r = startR; r < endR; r += 1) {
    const row = target[r];
    if (!row) continue;
    for (let c = startC; c < endC; c += 1) {
      row[c] = true;
    }
  }
}

function buildOwnershipRows(
  hasP1: boolean[][],
  hasP2: boolean[][],
  dims: GridDimensions,
): CellOwnershipGrid {
  const rows: CellOwner[][] = [];
  for (let r = 0; r < dims.nbCellRows; r += 1) {
    const row: CellOwner[] = [];
    const r1 = hasP1[r];
    const r2 = hasP2[r];
    for (let c = 0; c < dims.nbCellCols; c += 1) {
      row.push(resolveOwner(r1?.[c] ?? false, r2?.[c] ?? false));
    }
    rows.push(Object.freeze(row) as unknown as CellOwner[]);
  }
  return Object.freeze(rows);
}

export function computeCellOwnership(state: CellOwnershipInput): CellOwnershipGrid {
  const nbCellRows = Math.max(0, state.grid.nbRow - 1);
  const nbCellCols = Math.max(0, state.grid.nbCol - 1);
  if (nbCellRows === 0 || nbCellCols === 0) return Object.freeze([]);

  const hasP1 = Array.from({ length: nbCellRows }, () => Array<boolean>(nbCellCols).fill(false));
  const hasP2 = Array.from({ length: nbCellRows }, () => Array<boolean>(nbCellCols).fill(false));

  const dims: GridDimensions = { nbCellRows, nbCellCols };
  for (const sq of state.completedSquares) {
    if (sq.counted === false) continue;
    const target = sq.completedBy === 'player1' ? hasP1 : hasP2;
    markSquareCells(sq, target, dims);
  }

  return buildOwnershipRows(hasP1, hasP2, dims);
}
