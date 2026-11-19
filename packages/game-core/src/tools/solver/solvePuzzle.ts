import type { LevelConfig } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { createGrid, createPoint, isCellFree } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { getIceDots } from '../../modifiers/index.js';
import type { PuzzleSolverResult } from './types.js';
import { solveGreedy } from './greedySolver.js';
import { findOptimalSolutions } from './optimalSolver.js';
import { solveBlockingPuzzle } from './blockingSolver.js';

export { solveBlockingPuzzle } from './blockingSolver.js';
export { validatePuzzle } from './validatePuzzle.js';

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

function isBlockingPuzzle(config: LevelConfig): boolean {
  return (
    config.victoryCondition === 'noConcede' ||
    config.victoryCondition === 'survive' ||
    config.objective?.type === 'survive'
  );
}

function hasLockBonus(config: LevelConfig): boolean {
  return Boolean(
    config.bonusPolicy &&
    ((config.bonusPolicy.gifted?.lock ?? 0) > 0 || config.bonusPolicy.allowed?.includes('lock')),
  );
}

function solveEfficiencyPuzzle(
  config: LevelConfig,
  puzzle: ReturnType<typeof buildPuzzleGrid>,
): PuzzleSolverResult {
  const { grid, freeCells, initialSquares, iceDots } = puzzle;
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

export function solvePuzzle(config: LevelConfig): PuzzleSolverResult {
  const puzzle = buildPuzzleGrid(config);
  if (isBlockingPuzzle(config)) {
    return solveBlockingPuzzle(puzzle.grid, puzzle.freeCells, hasLockBonus(config));
  }
  return solveEfficiencyPuzzle(config, puzzle);
}
