import type { LevelConfig } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { createGrid, createPoint, isCellFree, setCell } from '../../grid/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares } from '../../squares/index.js';
import type { PuzzleSolverResult, PuzzleValidationResult } from './types.js';
import { solveGreedy } from './greedySolver.js';
import { findOptimalSolutions } from './optimalSolver.js';

function buildPuzzleGrid(config: LevelConfig): {
  grid: Grid;
  freeCells: Point[];
  initialSquares: Square[];
} {
  const grid = createGrid(config.nbRow, config.nbCol, config.inactiveDots, config.preList);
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

  return { grid, freeCells, initialSquares };
}

function solveBlockingPuzzle(grid: Grid, freeCells: Point[]): PuzzleSolverResult {
  const solutions: Point[][] = [];
  for (const humanMove of freeCells) {
    const gridAfterHuman = setCell(grid, humanMove, 'player1');
    let oppCanComplete = false;
    for (const oppMove of freeCells) {
      if (oppMove.row === humanMove.row && oppMove.col === humanMove.col) continue;
      const gridAfterOpp = setCell(gridAfterHuman, oppMove, 'player2');
      const newly = detectNewSquares(gridAfterOpp, oppMove, 'player2');
      if (newly.length > 0) {
        oppCanComplete = true;
        break;
      }
    }
    if (!oppCanComplete) {
      solutions.push([humanMove]);
    }
  }

  const isPlayable = solutions.length > 0;
  return {
    isPlayable,
    optimum: isPlayable ? 1 : 0,
    optimalCount: solutions.length,
    optimalSolutions: solutions,
    greedyMoves: solutions.length === 1 && freeCells.length > 1 ? 2 : 1,
  };
}

export function solvePuzzle(config: LevelConfig): PuzzleSolverResult {
  const { grid, freeCells, initialSquares } = buildPuzzleGrid(config);
  if (config.victoryCondition === 'noConcede') {
    return solveBlockingPuzzle(grid, freeCells);
  }

  const target = config.totalPoint;
  const { optimum, solutions } = findOptimalSolutions({
    startGrid: grid,
    freeCells,
    target,
    initialSquares,
    pointToHit: config.pointToHit,
  });
  const greedyMoves = solveGreedy({
    startGrid: grid,
    freeCells,
    targetSquares: target,
    initialSquares,
    pointToHit: config.pointToHit,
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

export function validatePuzzle(config: LevelConfig): PuzzleValidationResult {
  const solverRes = solvePuzzle(config);
  const reasons: string[] = [];

  if (!solverRes.isPlayable) {
    reasons.push('Puzzle is unplayable: target cannot be reached');
  }
  if (!config.stars || config.stars.three !== solverRes.optimum) {
    reasons.push(
      `stars.three (${config.stars?.three}) does not match optimum (${solverRes.optimum})`,
    );
  }
  if (solverRes.optimum >= solverRes.greedyMoves) {
    reasons.push(
      `optimum (${solverRes.optimum}) must be strictly less than greedy moves (${solverRes.greedyMoves})`,
    );
  }
  if (solverRes.optimalCount > 6) {
    reasons.push(`Too many optimal solutions (${solverRes.optimalCount} > 6)`);
  }

  return {
    ...solverRes,
    isValid: reasons.length === 0,
    reasons,
  };
}
