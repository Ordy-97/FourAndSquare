import type { CellState, PlayerId, Point, Square, SquareSizesConfig } from './types.ts';

export function isSizeAllowed(size: number, squareSizes?: SquareSizesConfig): boolean {
  if (!squareSizes) return true;
  if (squareSizes.min !== undefined && size < squareSizes.min) return false;
  if (squareSizes.max !== undefined && size > squareSizes.max) return false;
  return true;
}

export function getSquarePoints(sq: Square, squareSizes?: SquareSizesConfig): number {
  if (sq.counted === false) return 0;
  const pts = squareSizes?.points?.[sq.size];
  return pts !== undefined && pts > 0 ? pts : 1;
}

function isSquareAliveForPlayer(
  cells: readonly (readonly CellState[])[],
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): boolean {
  const opponent: PlayerId = player === 'player1' ? 'player2' : 'player1';
  let hasEmpty = false;
  for (const corner of corners) {
    const cell = cells[corner.row]?.[corner.col];
    if (cell === undefined || cell === 'inactive' || cell === opponent) return false;
    if (cell === 'empty') hasEmpty = true;
  }
  return hasEmpty;
}

function createSquareCorners(topLeft: Point, size: number): readonly [Point, Point, Point, Point] {
  return [
    topLeft,
    { row: topLeft.row, col: topLeft.col + size },
    { row: topLeft.row + size, col: topLeft.col },
    { row: topLeft.row + size, col: topLeft.col + size },
  ];
}

function areCornersCompleted(
  cells: readonly (readonly CellState[])[],
  corners: readonly [Point, Point, Point, Point],
  player: PlayerId,
): boolean {
  const nbRow = cells.length;
  const nbCol = cells[0]?.length ?? 0;
  return corners.every((c) => {
    if (c.row < 0 || c.row >= nbRow || c.col < 0 || c.col >= nbCol) return false;
    const cell = cells[c.row]?.[c.col];
    return cell === player || cell === 'neutral';
  });
}

export interface DetectOptions {
  readonly existingSquares: readonly Square[];
  readonly squareSizes?: SquareSizesConfig;
}

export function detectNewSquares(
  cells: readonly (readonly CellState[])[],
  placedPoint: Point,
  player: PlayerId,
  options: DetectOptions,
): readonly Square[] {
  const existingKeys = new Set(options.existingSquares.map((s) => s.key));
  const result: Square[] = [];
  const maxDim = Math.min(cells.length, cells[0]?.length ?? 0);

  for (let size = 1; size < maxDim; size += 1) {
    const counted = isSizeAllowed(size, options.squareSizes);
    const candidates: readonly Point[] = [
      { row: placedPoint.row, col: placedPoint.col },
      { row: placedPoint.row, col: placedPoint.col - size },
      { row: placedPoint.row - size, col: placedPoint.col },
      { row: placedPoint.row - size, col: placedPoint.col - size },
    ];
    for (const topLeft of candidates) {
      const key = `${topLeft.row},${topLeft.col}:${size}`;
      if (existingKeys.has(key)) continue;
      const corners = createSquareCorners(topLeft, size);
      if (areCornersCompleted(cells, corners, player)) {
        existingKeys.add(key);
        result.push(
          counted
            ? { key, topLeft, size, corners, completedBy: player, isTilted: false }
            : { key, topLeft, size, corners, completedBy: player, isTilted: false, counted: false },
        );
      }
    }
  }
  return result;
}

export function isGridFull(cells: readonly (readonly CellState[])[]): boolean {
  return cells.every((row) => row.every((cell) => cell !== 'empty'));
}

export function hasPotentialSquares(
  cells: readonly (readonly CellState[])[],
  player: PlayerId,
  existingSquares: readonly Square[],
  squareSizes?: SquareSizesConfig,
): boolean {
  const existingKeys = new Set(existingSquares.map((s) => s.key));
  const nbRow = cells.length;
  const nbCol = cells[0]?.length ?? 0;

  for (let r = 0; r < nbRow; r += 1) {
    for (let c = 0; c < nbCol; c += 1) {
      const maxS = Math.min(nbRow - 1 - r, nbCol - 1 - c);
      for (let s = 1; s <= maxS; s += 1) {
        if (!isSizeAllowed(s, squareSizes)) continue;
        const key = `${r},${c}:${s}`;
        if (existingKeys.has(key)) continue;
        const corners = createSquareCorners({ row: r, col: c }, s);
        if (isSquareAliveForPlayer(cells, corners, player)) return true;
      }
    }
  }
  return false;
}

export function canAnyPlayerFormSquare(
  cells: readonly (readonly CellState[])[],
  existingSquares: readonly Square[],
  squareSizes?: SquareSizesConfig,
): boolean {
  return (
    hasPotentialSquares(cells, 'player1', existingSquares, squareSizes) ||
    hasPotentialSquares(cells, 'player2', existingSquares, squareSizes)
  );
}
