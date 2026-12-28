import type { LevelConfig, PrePlacedDot } from '../../config/index.js';
import { createGrid, createPoint, isCellFree, type Point } from '../../grid/index.js';
import { getGoldDots, getIceDots, getNeutralDots } from '../../modifiers/index.js';
import { isTiltedAllowed } from '../../squares/index.js';
import { solveGreedy, type PuzzleSolverResult } from '../solver/index.js';
import { validateLevel } from '../validator/index.js';
import type { DailySlotPlan } from './dailyCalendarPlanner.js';
import { toCandidateLevelConfig, type CandidateSpec } from './dailyCandidateHelpers.js';
import {
  DAILY_DIFFICULTY_CONFIG,
  DAILY_GREEDY_FAILED_MOVES,
  type DailyFamilyId,
} from './dailyConfig.js';
import { countDecoys, replaySolutionCheck, type ReplaySolutionResult } from './dailyDifficulty.js';
import { DAILY_FAMILIES } from './dailyFamilies.js';

function satisfiesFamilyEffects(
  families: readonly DailyFamilyId[],
  r: ReplaySolutionResult,
): boolean {
  const checks: Record<string, boolean> = {
    thaw: r.usedThaw,
    sharedStones: r.usedNeutral,
    goldRush: r.usedGold,
    aimBig: r.usedSize2Plus,
    diagonal: r.usedTilted,
  };
  return families.every((fam) => checks[fam] !== false);
}

function collectGreedyObj(cfg: LevelConfig) {
  const obj = cfg.objective;
  return {
    shape: obj?.type === 'shape' ? obj.shape : undefined,
    shapeCount: obj?.type === 'shape' ? obj.count : undefined,
    doubleSquare: obj?.type === 'doubleSquare',
    doubleSquareCount: obj?.type === 'doubleSquare' ? obj.count : undefined,
  };
}

export function quickGreedyTooEasy(cfg: LevelConfig): boolean {
  const ice = [...getIceDots(cfg)];
  const preList: PrePlacedDot[] = [
    ...cfg.preList,
    ...getNeutralDots(cfg).map((point) => ({ point, player: 'neutral' as const })),
  ];
  const grid = createGrid(cfg.nbRow, cfg.nbCol, [...cfg.inactiveDots, ...ice], preList);
  const free: Point[] = [];
  for (let r = 0; r < cfg.nbRow; r += 1) {
    for (let c = 0; c < cfg.nbCol; c += 1) {
      const pt = createPoint(r, c);
      if (isCellFree(grid, pt)) free.push(pt);
    }
  }
  const g = solveGreedy({
    startGrid: grid,
    freeCells: [...free, ...ice],
    targetSquares: cfg.totalPoint,
    pointToHit: cfg.pointToHit,
    iceDots: ice,
    goldDots: getGoldDots(cfg),
    allowTilted: isTiltedAllowed(cfg),
    squareSizes: cfg.squareSizes,
    ...collectGreedyObj(cfg),
  });
  return Number.isFinite(g) && g <= DAILY_DIFFICULTY_CONFIG.minOptimum;
}

export interface VerifiedCandidate {
  readonly decoyCount: number;
  readonly coups: number;
  readonly greedyMoves: number;
  readonly firstSol: readonly Point[];
}

function checkSolverBounds(
  solver: PuzzleSolverResult,
): { coups: number; greedyMoves: number } | null {
  const dc = DAILY_DIFFICULTY_CONFIG;
  if (!solver.isPlayable || solver.optimum < dc.minOptimum || solver.optimum > dc.maxOptimum)
    return null;
  if (solver.optimalCount < 1 || solver.optimalCount > dc.maxOptimalSolutions) return null;
  const coups = solver.optimum + dc.marginMoves;
  const greedyMoves = solver.greedyMoves > 0 ? solver.greedyMoves : DAILY_GREEDY_FAILED_MOVES;
  return greedyMoves <= solver.optimum && greedyMoves <= coups ? null : { coups, greedyMoves };
}

export function verifyCandidate(
  plan: DailySlotPlan,
  spec: CandidateSpec,
  solver: PuzzleSolverResult,
): VerifiedCandidate | null {
  const bounds = checkSolverBounds(solver);
  const firstSol = solver.optimalSolutions[0];
  if (!bounds || !firstSol || firstSol.length !== solver.optimum) return null;
  const evalCfg = toCandidateLevelConfig(spec, bounds.coups);
  if (!validateLevel(evalCfg).valid) return null;
  const decoyCount = countDecoys(evalCfg, solver);
  if (decoyCount < DAILY_DIFFICULTY_CONFIG.minDecoys) return null;
  const replay = replaySolutionCheck(evalCfg, firstSol);
  if (!replay.won || !satisfiesFamilyEffects(plan.families, replay)) return null;
  if (plan.families.every((f) => DAILY_FAMILIES[f].requiresSetupMove) && !replay.hasSetupMove)
    return null;
  return { decoyCount, coups: bounds.coups, greedyMoves: bounds.greedyMoves, firstSol };
}
