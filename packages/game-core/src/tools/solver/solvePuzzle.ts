import type { LevelConfig, PrePlacedDot } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { createGrid, createPoint, isCellFree } from '../../grid/index.js';
import { getGoldDots, getIceDots, getNeutralDots } from '../../modifiers/index.js';
import type { Square } from '../../squares/index.js';
import { detectNewSquares, isTiltedAllowed } from '../../squares/index.js';
import { solveBlockingPuzzle } from './blockingSolver.js';
import { solveGreedy } from './greedySolver.js';
import { findOptimalSolutions } from './optimalSolver.js';
import type { PuzzleSolverResult } from './types.js';

export { solveBlockingPuzzle } from './blockingSolver.js';
export { validatePuzzle } from './validatePuzzle.js';

export interface SolvePuzzleOptions {
  readonly maxMoves?: number;
  readonly maxSolutions?: number;
}

function mergeNeutralPreList(config: LevelConfig): readonly PrePlacedDot[] {
  const list: PrePlacedDot[] = [...(config.preList ?? [])];
  const seen = new Set(list.map((p) => `${p.point.row},${p.point.col}`));
  for (const nd of getNeutralDots(config)) {
    const key = `${nd.row},${nd.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push({ point: nd, player: 'neutral' });
    }
  }
  return list;
}

function buildPuzzleGrid(config: LevelConfig): {
  grid: Grid;
  freeCells: Point[];
  initialSquares: Square[];
  iceDots: Point[];
} {
  const iceDots = [...getIceDots(config)];
  const inactive = [...(config.inactiveDots ?? []), ...iceDots];
  const preList = mergeNeutralPreList(config);
  const grid = createGrid(config.nbRow, config.nbCol, inactive, preList);
  const initialSquares: Square[] = [];
  for (const pre of preList) {
    if (pre.player === 'player1') {
      const newly = detectNewSquares(grid, pre.point, 'player1', {
        existingSquares: initialSquares,
        pointToHit: config.pointToHit ?? undefined,
        squareSizes: config.squareSizes,
      });
      initialSquares.push(...newly);
    }
  }
  const freeCells: Point[] = [];
  for (let r = 0; r < config.nbRow; r += 1) {
    for (let c = 0; c < config.nbCol; c += 1) {
      const pt = createPoint(r, c);
      if (isCellFree(grid, pt)) freeCells.push(pt);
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

function resolvePuzzleShape(config: LevelConfig): {
  shape?: 'tilted' | 'size3';
  shapeCount?: number;
} {
  if (config.shape) return { shape: config.shape.shape, shapeCount: config.shape.count };
  if (config.objective?.type === 'shape') {
    return { shape: config.objective.shape, shapeCount: config.objective.count };
  }
  return {};
}

function resolveDoubleSquare(config: LevelConfig): {
  doubleSquare: boolean;
  doubleSquareCount?: number;
} {
  if (config.objective?.type === 'doubleSquare') {
    return { doubleSquare: true, doubleSquareCount: config.objective.count };
  }
  if (config.doubleSquare) {
    return { doubleSquare: true, doubleSquareCount: config.doubleSquare.count };
  }
  return { doubleSquare: false };
}

function solveEfficiencyPuzzle(
  config: LevelConfig,
  puzzle: ReturnType<typeof buildPuzzleGrid>,
  options?: SolvePuzzleOptions,
): PuzzleSolverResult {
  const { grid, freeCells, initialSquares, iceDots } = puzzle;
  const target = config.totalPoint;
  const { shape, shapeCount } = resolvePuzzleShape(config);
  const { doubleSquare, doubleSquareCount } = resolveDoubleSquare(config);
  const goldDots = getGoldDots(config);
  const solverOpts = {
    startGrid: grid,
    freeCells: [...freeCells, ...iceDots],
    target,
    initialSquares,
    pointToHit: config.pointToHit,
    iceDots,
    goldDots,
    shape,
    shapeCount,
    doubleSquare,
    doubleSquareCount,
    allowTilted: isTiltedAllowed(config),
    squareSizes: config.squareSizes,
    maxMoves: options?.maxMoves,
    maxSolutions: options?.maxSolutions,
  };
  const { optimum, solutions } = findOptimalSolutions(solverOpts);
  const greedyMoves = solveGreedy({ ...solverOpts, targetSquares: target });
  const isPlayable = Number.isFinite(optimum);
  return {
    isPlayable,
    optimum: isPlayable ? optimum : 0,
    optimalCount: solutions.length,
    optimalSolutions: solutions,
    greedyMoves: Number.isFinite(greedyMoves) ? greedyMoves : 0,
  };
}

export function solvePuzzle(config: LevelConfig, options?: SolvePuzzleOptions): PuzzleSolverResult {
  const puzzle = buildPuzzleGrid(config);
  if (isBlockingPuzzle(config)) {
    return solveBlockingPuzzle(puzzle.grid, puzzle.freeCells, hasLockBonus(config));
  }
  return solveEfficiencyPuzzle(config, puzzle, options);
}
