import { solvePuzzle, type PuzzleSolverResult } from '../solver/index.js';
import type { DailySlotPlan } from './dailyCalendarPlanner.js';
import {
  canonicalBoardKey,
  hasInitialCompletedSquares,
  toCandidateLevelConfig,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';
import { DAILY_DIFFICULTY_CONFIG } from './dailyConfig.js';
import { computeDailyDifficulty } from './dailyDifficulty.js';
import { createSeededRandomPort, evaluateReferenceBot } from './dailyReferenceBot.js';
import {
  quickGreedyTooEasy,
  verifyCandidate,
  type VerifiedCandidate,
} from './dailyValidatorChecks.js';
import type { DailyPuzzleEntry } from './types.js';

function buildEntryFromVerified(params: {
  readonly plan: DailySlotPlan;
  readonly spec: CandidateSpec;
  readonly solver: PuzzleSolverResult;
  readonly verified: VerifiedCandidate;
  readonly botSolveRate: number;
}): DailyPuzzleEntry {
  const { plan, spec, solver, verified, botSolveRate } = params;
  const difficulty = computeDailyDifficulty(
    { family: plan.family, coups: verified.coups, decoyCount: verified.decoyCount, botSolveRate },
    solver,
  );
  return {
    id: `d2-${String(plan.index + 1).padStart(3, '0')}`,
    family: plan.family,
    families: [...plan.families],
    tier: plan.tier,
    nbRow: spec.nbRow,
    nbCol: spec.nbCol,
    totalPoint: spec.totalPoint,
    coups: verified.coups,
    optimum: solver.optimum,
    greedyMoves: verified.greedyMoves,
    optimalCount: solver.optimalCount,
    decoyCount: verified.decoyCount,
    difficulty,
    botSolveRate,
    preList: [...spec.preList],
    sampleSolution: [...verified.firstSol],
    ...(spec.inactiveDots?.length ? { inactiveDots: [...spec.inactiveDots] } : {}),
    ...(spec.pointToHit ? { pointToHit: spec.pointToHit } : {}),
    ...(spec.modifiers?.length ? { modifiers: [...spec.modifiers] } : {}),
    ...(spec.objective ? { objective: spec.objective } : {}),
    ...(spec.allowTilted ? { allowTilted: true } : {}),
    ...(spec.squareSizes ? { squareSizes: spec.squareSizes } : {}),
  };
}

export function evaluateDailyCandidate(
  plan: DailySlotPlan,
  spec: CandidateSpec,
  seenKeys: Set<string>,
  botSeed: number,
): DailyPuzzleEntry | null {
  const key = canonicalBoardKey(spec);
  if (seenKeys.has(key)) return null;
  const dc = DAILY_DIFFICULTY_CONFIG;
  const probeCfg = toCandidateLevelConfig(spec, dc.maxOptimum + dc.marginMoves);
  if (hasInitialCompletedSquares(probeCfg) || quickGreedyTooEasy(probeCfg)) return null;
  const solver = solvePuzzle(probeCfg, {
    maxMoves: dc.maxOptimum,
    maxSolutions: dc.maxOptimalSolutions + 1,
  });
  const verified = verifyCandidate(plan, spec, solver);
  if (!verified) return null;
  const botRes = evaluateReferenceBot(
    toCandidateLevelConfig(spec, verified.coups),
    createSeededRandomPort(botSeed),
    dc.botTrials,
    { earlyAbortBand: { min: dc.botSolveRateMin, max: dc.botSolveRateMax } },
  );
  if (botRes.trials < dc.botTrials) return null;
  if (botRes.solveRate < dc.botSolveRateMin || botRes.solveRate > dc.botSolveRateMax) return null;
  seenKeys.add(key);
  return buildEntryFromVerified({ plan, spec, solver, verified, botSolveRate: botRes.solveRate });
}
