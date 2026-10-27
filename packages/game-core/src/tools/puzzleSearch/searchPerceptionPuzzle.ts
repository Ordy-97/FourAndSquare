import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import type { Grid, Point } from '../../grid/index.js';
import { createGrid, createPoint, setCell } from '../../grid/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { solvePuzzle } from '../solver/index.js';
import type { PerceptionPuzzleResult } from './types.js';

interface CompletionSummary {
  readonly completions: Point[];
  readonly doubleSquare: boolean;
  readonly hasSize3: boolean;
}

function evaluateCompletions(grid: Grid, allPre: readonly Point[]): CompletionSummary {
  const completions: Point[] = [];
  let doubleSquare = false;
  let hasSize3 = false;

  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      if (!allPre.some((p) => p.row === r && p.col === c)) {
        const pt = createPoint(r, c);
        const testG = setCell(grid, pt, 'player1');
        const newly = detectNewSquares(testG, pt, 'player1');
        if (newly.length > 0) {
          if (newly.length > 1) doubleSquare = true;
          if (newly.some((s) => s.size >= 3)) hasSize3 = true;
          completions.push(pt);
        }
      }
    }
  }
  return { completions, doubleSquare, hasSize3 };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    const target = copy[j];
    if (tmp !== undefined && target !== undefined) {
      copy[i] = target;
      copy[j] = tmp;
    }
  }
  return copy;
}

function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildPreList(essential: readonly Point[], decoys: readonly Point[]): Point[] {
  return [...essential, ...decoys];
}

function pickDecoys(essential: Point[], seed: number): Point[] {
  const forbidden = [...essential, createPoint(3, 3), createPoint(3, 5)];
  const candidateCells: Point[] = [];
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      if (!forbidden.some((p) => p.row === r && p.col === c)) {
        candidateCells.push(createPoint(r, c));
      }
    }
  }
  const rng = createRng(seed);
  return shuffleWithRng(candidateCells, rng).slice(0, 4);
}

export function searchPerceptionPuzzle(seed = 3): PerceptionPuzzleResult {
  const essential = [
    createPoint(0, 0),
    createPoint(0, 3),
    createPoint(3, 0),
    createPoint(2, 4),
    createPoint(2, 5),
    createPoint(3, 4),
  ];
  const decoys = pickDecoys(essential, seed);
  const allPre = buildPreList(essential, decoys);

  let grid = createGrid(6, 6);
  for (const p of allPre) grid = setCell(grid, p, 'player1');

  const { completions, doubleSquare, hasSize3 } = evaluateCompletions(grid, allPre);
  if (completions.length !== 2 || doubleSquare || !hasSize3) {
    throw new Error(`Seed ${seed} does not satisfy perception puzzle constraints`);
  }

  const config: LevelConfig = parseLevelConfig({
    nbRow: 6,
    nbCol: 6,
    only: true,
    totalPoint: 2,
    coups: 4,
    preList: allPre.map((p) => ({ point: p, player: 'player1' })),
    stars: { metric: 'moves', two: 3, three: 2 },
  });

  const solverRes = solvePuzzle(config);
  if (solverRes.optimum !== 2) {
    throw new Error(`Solver did not find optimum 2 for seed ${seed}`);
  }

  return {
    seed,
    config,
    completionPoints: completions,
    decoyPoints: decoys,
    largeSquareSize: 3,
  };
}
