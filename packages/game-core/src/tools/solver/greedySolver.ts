import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';

export interface GreedySolverOptions {
  readonly startGrid: Grid;
  readonly freeCells: readonly Point[];
  readonly targetSquares: number;
  readonly initialSquares?: readonly Square[];
  readonly pointToHit?: Point | null;
}

interface GreedyStep {
  readonly bestIdx: number;
  readonly bestNewSquares: readonly Square[];
}

function findBestGreedyStep(
  grid: Grid,
  remaining: readonly Point[],
  squares: readonly Square[],
  pointToHit: Point | null,
): GreedyStep {
  let bestIdx = -1;
  let bestCount = -1;
  let bestNewSquares: readonly Square[] = [];

  for (let i = 0; i < remaining.length; i += 1) {
    const pt = remaining[i];
    if (!pt) continue;
    const testGrid = setCell(grid, pt, 'player1');
    const newly = detectNewSquares(testGrid, pt, 'player1', {
      existingSquares: squares,
      pointToHit: pointToHit ?? undefined,
    });
    if (newly.length > bestCount) {
      bestCount = newly.length;
      bestIdx = i;
      bestNewSquares = newly;
    }
  }

  if (bestCount === 0 && pointToHit) {
    const hitIdx = remaining.findIndex((p) => p.row === pointToHit.row && p.col === pointToHit.col);
    if (hitIdx >= 0) {
      return { bestIdx: hitIdx, bestNewSquares: [] };
    }
  }

  return { bestIdx, bestNewSquares };
}

export function solveGreedy(options: GreedySolverOptions): number {
  const { startGrid, freeCells, targetSquares, initialSquares = [], pointToHit = null } = options;
  let grid = startGrid;
  const remaining = [...freeCells];
  const squares: Square[] = [...initialSquares];
  let moves = 0;

  while (squares.length < targetSquares && remaining.length > 0) {
    const { bestIdx, bestNewSquares } = findBestGreedyStep(grid, remaining, squares, pointToHit);
    if (bestIdx < 0) break;
    const chosen = remaining.splice(bestIdx, 1)[0];
    if (!chosen) break;
    grid = setCell(grid, chosen, 'player1');
    squares.push(...bestNewSquares);
    moves += 1;
  }

  return squares.length >= targetSquares ? moves : Number.POSITIVE_INFINITY;
}
