import type { LevelConfig } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { createGrid, createPoint, isCellFree, setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { getIceDots } from '../../modifiers/index.js';
import type { PuzzleSolverResult } from './types.js';
import { solveGreedy } from './greedySolver.js';
import { findOptimalSolutions } from './optimalSolver.js';

function buildPuzzleGrid(config: LevelConfig): {
  grid: Grid;
  freeCells: Point[];
  initialSquares: Square[];
  iceDots: Point[];
} {
  const iceDots = [...getIceDots(config)];
  const inactive = [...(config.inactiveDots ?? []), ...iceDots];
  const grid = createGrid(config.nbRow, config.nbCol, inactive, config.preList);
  const initialSquares: Square[] = [];
  for (const pre of config.preList ?? []) {
    if (pre.player === 'player1') {
      const newly = detectNewSquares(grid, pre.point, 'player1', {
        existingSquares: initialSquares,
        pointToHit: config.pointToHit ?? undefined,
      });
      initialSquares.push(...newly);
    }
  }

  const freeCells: Point[] = [];
  for (let r = 0; r < config.nbRow; r += 1) {
    for (let c = 0; c < config.nbCol; c += 1) {
      const pt = createPoint(r, c);
      if (isCellFree(grid, pt)) {
        freeCells.push(pt);
      }
    }
  }

  return { grid, freeCells, initialSquares, iceDots };
}

function checkOpponentCannotComplete(grid: Grid, freeCells: Point[]): boolean {
  for (const oppMove of freeCells) {
    const gridAfterOpp = setCell(grid, oppMove, 'player2');
    if (detectNewSquares(gridAfterOpp, oppMove, 'player2').length > 0) {
      return false;
    }
  }
  return true;
}

function findLockSolutions(grid: Grid, freeCells: Point[], humanMove: Point): Point[][] {
  const solutions: Point[][] = [];
  const gridAfterHuman = setCell(grid, humanMove, 'player1');
  for (const lockTarget of freeCells) {
    if (lockTarget.row === humanMove.row && lockTarget.col === humanMove.col) continue;
    const gridAfterLock = setCell(gridAfterHuman, lockTarget, 'inactive');
    const remaining = freeCells.filter(
      (p) =>
        !(p.row === humanMove.row && p.col === humanMove.col) &&
        !(p.row === lockTarget.row && p.col === lockTarget.col),
    );
    if (checkOpponentCannotComplete(gridAfterLock, remaining)) {
      solutions.push([humanMove, lockTarget]);
    }
  }
  return solutions;
}

function solveBlockingPuzzle(grid: Grid, freeCells: Point[], hasLock = false): PuzzleSolverResult {
  const solutions: Point[][] = [];
  for (const humanMove of freeCells) {
    if (hasLock) {
      solutions.push(...findLockSolutions(grid, freeCells, humanMove));
    } else {
      const gridAfterHuman = setCell(grid, humanMove, 'player1');
      const remaining = freeCells.filter(
        (p) => !(p.row === humanMove.row && p.col === humanMove.col),
      );
      if (checkOpponentCannotComplete(gridAfterHuman, remaining)) {
        solutions.push([humanMove]);
      }
    }
  }

  const isPlayable = solutions.length > 0;
  return {
    isPlayable,
    optimum: isPlayable ? 1 : 0,
    optimalCount: solutions.length,
    optimalSolutions: solutions,
    greedyMoves: isPlayable ? 2 : 1,
  };
}

export function solvePuzzle(config: LevelConfig): PuzzleSolverResult {
  const { grid, freeCells, initialSquares, iceDots } = buildPuzzleGrid(config);
  if (config.victoryCondition === 'noConcede') {
    const hasLock = Boolean(config.bonusPolicy && (config.bonusPolicy.gifted?.lock ?? 0) > 0);
    return solveBlockingPuzzle(grid, freeCells, hasLock);
  }

  const target = config.totalPoint;
  const allCandidateCells = [...freeCells, ...iceDots];
  const { optimum, solutions } = findOptimalSolutions({
    startGrid: grid,
    freeCells: allCandidateCells,
    target,
    initialSquares,
    pointToHit: config.pointToHit,
    iceDots,
  });
  const greedyMoves = solveGreedy({
    startGrid: grid,
    freeCells: allCandidateCells,
    targetSquares: target,
    initialSquares,
    pointToHit: config.pointToHit,
    iceDots,
  });
  const isPlayable = Number.isFinite(optimum);

  return {
    isPlayable,
    optimum: isPlayable ? optimum : 0,
    optimalCount: solutions.length,
    optimalSolutions: solutions,
    greedyMoves: Number.isFinite(greedyMoves) ? greedyMoves : 0,
  };
}

export { validatePuzzle } from './validatePuzzle.js';
