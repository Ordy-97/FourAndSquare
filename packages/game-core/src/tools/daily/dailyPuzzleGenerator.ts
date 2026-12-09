import { parseLevelConfig } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createGrid, createPoint, setCell } from '../../grid/index.js';
import { detectNewSquares } from '../../squares/index.js';
import { solvePuzzle } from '../solver/index.js';
import { canonicalPreKey, tryPerceptionPuzzle } from './dailyPerceptionSeed.js';
import type { DailyPuzzleEntry } from './types.js';

interface TierSpec {
  readonly tier: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  readonly size: 5 | 6;
  readonly target: number;
  readonly minOptimum: number;
  readonly maxOptimum: number;
  readonly marginMoves: number;
  readonly preCount: number;
}

const TIER_SPECS: readonly TierSpec[] = [
  { tier: 0, size: 5, target: 2, minOptimum: 2, maxOptimum: 2, marginMoves: 2, preCount: 7 },
  { tier: 1, size: 5, target: 2, minOptimum: 2, maxOptimum: 3, marginMoves: 2, preCount: 8 },
  { tier: 2, size: 5, target: 3, minOptimum: 2, maxOptimum: 3, marginMoves: 1, preCount: 8 },
  { tier: 3, size: 6, target: 2, minOptimum: 2, maxOptimum: 3, marginMoves: 2, preCount: 8 },
  { tier: 4, size: 6, target: 3, minOptimum: 2, maxOptimum: 3, marginMoves: 2, preCount: 9 },
  { tier: 5, size: 6, target: 3, minOptimum: 2, maxOptimum: 4, marginMoves: 1, preCount: 9 },
  { tier: 6, size: 6, target: 4, minOptimum: 3, maxOptimum: 4, marginMoves: 1, preCount: 10 },
];

function nextRng(state: { value: number }): number {
  state.value = (state.value * 1664525 + 1013904223) >>> 0;
  return state.value / 4294967296;
}

function buildAllCells(size: number): Point[] {
  const cells: Point[] = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) cells.push(createPoint(r, c));
  }
  return cells;
}

function pickSeededPreList(spec: TierSpec, rngState: { value: number }): Point[] | null {
  const pool = buildAllCells(spec.size);
  let grid = createGrid(spec.size, spec.size);
  const chosen: Point[] = [];
  if (spec.tier >= 5) {
    const r = Math.floor(nextRng(rngState) * (spec.size - 2));
    const c = Math.floor(nextRng(rngState) * (spec.size - 2));
    const anchor = [
      [r, c],
      [r + 1, c],
      [r, c + 2],
      [r + 1, c + 2],
      [r + 2, c + 1],
    ] as const;
    for (const [ar, ac] of anchor) {
      const pt = createPoint(ar, ac);
      grid = setCell(grid, pt, 'player1');
      chosen.push(pt);
    }
  }
  while (chosen.length < spec.preCount && pool.length > 0) {
    const pt = pool.splice(Math.floor(nextRng(rngState) * pool.length), 1)[0];
    if (!pt || chosen.some((p) => p.row === pt.row && p.col === pt.col)) continue;
    const testGrid = setCell(grid, pt, 'player1');
    if (detectNewSquares(testGrid, pt, 'player1').length === 0) {
      grid = testGrid;
      chosen.push(pt);
    }
  }
  return chosen.length === spec.preCount ? chosen : null;
}

function evaluateCandidate(
  spec: TierSpec,
  preList: readonly Point[],
  index: number,
): DailyPuzzleEntry | null {
  const config = parseLevelConfig({
    nbRow: spec.size,
    nbCol: spec.size,
    only: true,
    iaLevel: 0,
    totalPoint: spec.target,
    coups: spec.maxOptimum + spec.marginMoves,
    preList: preList.map((point) => ({ point, player: 'player1' })),
    bonusPolicy: { allowed: 'none', pure: true, starsRequireNoBonus: true },
  });
  const res = solvePuzzle(config);
  const first = res.optimalSolutions[0];
  if (!res.isPlayable || !first || first.length === 0) return null;
  if (res.optimum < spec.minOptimum || res.optimum > spec.maxOptimum) return null;
  if (res.optimalCount > 1 && res.optimum >= res.greedyMoves) return null;
  return {
    id: `daily-${String(index + 1).padStart(3, '0')}`,
    tier: spec.tier,
    nbRow: spec.size,
    nbCol: spec.size,
    totalPoint: spec.target,
    coups: res.optimum + spec.marginMoves,
    optimum: res.optimum,
    greedyMoves: res.greedyMoves,
    optimalCount: res.optimalCount,
    preList: [...preList],
    sampleSolution: [...first],
  };
}

function generateSingleEntry(
  index: number,
  rngState: { value: number },
  perceptionSeed: { value: number },
  seenKeys: Set<string>,
): DailyPuzzleEntry {
  const spec = TIER_SPECS[index % 7] ?? TIER_SPECS[0];
  if (!spec) throw new Error('Missing TierSpec');
  if (spec.tier === 3 && index < 35) {
    const perc = tryPerceptionPuzzle(index, perceptionSeed, seenKeys);
    if (perc) return perc;
  }
  for (let guard = 0; guard < 4000; guard += 1) {
    const preList = pickSeededPreList(spec, rngState);
    if (!preList) continue;
    const key = canonicalPreKey(spec.size, spec.target, preList);
    if (seenKeys.has(key)) continue;
    const candidate = evaluateCandidate(spec, preList, index);
    if (candidate) {
      seenKeys.add(key);
      return candidate;
    }
  }
  throw new Error(`Unable to generate daily puzzle #${index + 1} (tier ${spec.tier})`);
}

export function generateDailyPuzzlePool(count = 120, baseSeed = 20261207): DailyPuzzleEntry[] {
  const rngState = { value: baseSeed >>> 0 };
  const perceptionSeed = { value: 2 };
  const seenKeys = new Set<string>();
  const puzzles: DailyPuzzleEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    puzzles.push(generateSingleEntry(i, rngState, perceptionSeed, seenKeys));
  }
  return puzzles;
}
