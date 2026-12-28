import { planDailyCalendar, type DailySlotPlan } from './dailyCalendarPlanner.js';
import { evaluateDailyCandidate } from './dailyCandidateValidator.js';
import { DAILY_POOL_SIZE } from './dailyConfig.js';
import { buildCandidateForFamilies } from './dailyFamilyGenerators.js';
import { createSeededRandomPort } from './dailyReferenceBot.js';
import type { DailyPuzzleEntry } from './types.js';

export function generateSingleDailyEntry(
  plan: DailySlotPlan,
  seed: number,
  seenKeys: Set<string>,
  maxAttempts = 8000,
): DailyPuzzleEntry {
  const rng = createSeededRandomPort(seed);
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const size: 6 | 7 = attempt % 3 === 0 ? (plan.gridSize === 6 ? 7 : 6) : plan.gridSize;
    const targetOpt: 4 | 5 =
      attempt % 5 === 0 ? (plan.targetOptimum === 4 ? 5 : 4) : plan.targetOptimum;
    const spec = buildCandidateForFamilies(plan.families, size, targetOpt, rng);
    const entry = evaluateDailyCandidate(plan, spec, seenKeys, seed + attempt * 31);
    if (entry) return entry;
  }
  throw new Error(
    `Unable to generate daily v2 puzzle #${plan.day} (families: ${plan.families.join('+')}, tier: ${plan.tier})`,
  );
}

export function generateDailyPuzzlePool(
  count = DAILY_POOL_SIZE,
  baseSeed = 20261228,
): DailyPuzzleEntry[] {
  const plans = planDailyCalendar(count, baseSeed);
  const seenKeys = new Set<string>();
  const puzzles: DailyPuzzleEntry[] = [];
  for (const plan of plans) {
    puzzles.push(generateSingleDailyEntry(plan, baseSeed + plan.index * 7919, seenKeys));
  }
  return puzzles;
}
