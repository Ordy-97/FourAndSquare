import type { CellState, PlayerId, Point, Square } from './types.ts';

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
  const gridSize = cells.length;
  return corners.every((c) => {
    if (c.row < 0 || c.row >= gridSize || c.col < 0 || c.col >= gridSize) return false;
    const cell = cells[c.row]?.[c.col];
    return cell === player || cell === 'neutral';
  });
}

export function detectNewSquares(
  cells: readonly (readonly CellState[])[],
  placedPoint: Point,
  player: PlayerId,
  existingSquares: readonly Square[],
): readonly Square[] {
  const existingKeys = new Set(existingSquares.map((s) => s.key));
  const result: Square[] = [];
  const gridSize = cells.length;

  for (let size = 1; size < gridSize; size += 1) {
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
        result.push({ key, topLeft, size, corners, completedBy: player, isTilted: false });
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
): boolean {
  const existingKeys = new Set(existingSquares.map((s) => s.key));
  const sizeLimit = cells.length;

  for (let r = 0; r < sizeLimit; r += 1) {
    for (let c = 0; c < sizeLimit; c += 1) {
      const maxS = Math.min(sizeLimit - 1 - r, sizeLimit - 1 - c);
      for (let s = 1; s <= maxS; s += 1) {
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
): boolean {
  return (
    hasPotentialSquares(cells, 'player1', existingSquares) ||
    hasPotentialSquares(cells, 'player2', existingSquares)
  );
}
