import type { Grid, Point } from '../../grid/index.js';
import { setCell } from '../../grid/index.js';
import { detectNewSquares } from '../../squares/index.js';
import type { PuzzleSolverResult } from './types.js';

export function findOpponentThreats(grid: Grid, freeCells: Point[]): Point[] {
  const threats: Point[] = [];
  for (const pt of freeCells) {
    const gridAfterOpp = setCell(grid, pt, 'player2');
    if (detectNewSquares(gridAfterOpp, pt, 'player2').length > 0) {
      threats.push(pt);
    }
  }
  return threats;
}

function buildSingleLockSolutions(threat: Point, freeCells: Point[]): Point[][] {
  const solutions: Point[][] = [];
  for (const other of freeCells) {
    if (other.row === threat.row && other.col === threat.col) continue;
    solutions.push([threat, other]);
    solutions.push([other, threat]);
  }
  return solutions;
}

function buildThreatSolutions(threats: Point[], freeCells: Point[], hasLock: boolean): Point[][] {
  const [t0, t1] = threats;
  if (!t0) {
    return freeCells.map((move) => [move]);
  }
  if (!t1 && !hasLock) {
    return [[t0]];
  }
  if (!t1 && hasLock) {
    return buildSingleLockSolutions(t0, freeCells);
  }
  if (t0 && t1 && threats.length === 2 && hasLock) {
    return [
      [t0, t1],
      [t1, t0],
    ];
  }
  return [];
}

export function solveBlockingPuzzle(
  grid: Grid,
  freeCells: Point[],
  hasLock = false,
): PuzzleSolverResult {
  const threats = findOpponentThreats(grid, freeCells);
  const solutions = buildThreatSolutions(threats, freeCells, hasLock);
  const isPlayable = solutions.length > 0;
  return {
    isPlayable,
    optimum: isPlayable ? 1 : 0,
    optimalCount: solutions.length,
    optimalSolutions: solutions,
    greedyMoves: isPlayable ? 2 : 1,
  };
}
