import { computeDailyStars, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import {
  fetchDailyLeaderboard,
  fetchDailySolveRate,
  submitDailyResult,
  type DailyLeaderboardResult,
} from '../services/dailyCommunityService.js';
import { recordDailyCompletion } from '../services/dailyStreakService.js';
import { buildDailySummary, type DailyOutcomeSummary } from './dailyOutcomeSummary.js';
import { applyFirstWinSideEffects } from './dailyVictorySideEffects.js';

export type { DailyOutcomeSummary } from './dailyOutcomeSummary.js';

async function syncDailyOutcomeToServer(p: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly hintUsed: boolean;
  readonly moves: number;
  readonly stars: 1 | 2 | 3;
  readonly stonesEarned: number;
  readonly attemptElapsedMs?: number;
  readonly outcome: ReturnType<typeof recordDailyCompletion>;
}): Promise<void> {
  if (p.outcome.isFirstCompletionToday) {
    await applyFirstWinSideEffects({
      dateKey: p.dateKey,
      puzzleId: p.puzzle.id,
      family: p.puzzle.families.join('+'),
      hintUsed: p.hintUsed,
      moves: p.moves,
      stars: p.stars,
      stoneAmount: p.stonesEarned,
      outcome: p.outcome,
    });
    return;
  }
  await submitDailyResult({
    dailyDate: p.dateKey,
    solved: true,
    moves: p.outcome.todayRecord.moves,
    stars: p.outcome.todayRecord.stars as 1 | 2 | 3,
    attempts: p.outcome.todayRecord.attemptsToWin,
    totalTimeMs:
      p.outcome.todayRecord.totalTimeMs ?? Math.max(1, Math.round(p.attemptElapsedMs ?? 1000)),
    puzzleId: p.puzzle.id,
    family: p.puzzle.families.join('+'),
    hintUsed: Boolean(p.outcome.todayRecord.hintUsed),
  });
}

function computeOutcomeAndStones(input: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly moves: number;
  readonly latestStorage: DailyStorageData;
  readonly attemptElapsedMs?: number;
  readonly hintUsed?: boolean;
}) {
  const hintUsed = Boolean(input.hintUsed);
  const rawStars = computeDailyStars(
    input.moves,
    input.puzzle.optimum,
    input.puzzle.coups,
    hintUsed,
  );
  const stars = (rawStars > 0 ? rawStars : 1) as 1 | 2 | 3;
  const dailyPlusOn = isFeatureEnabled('dailyPlus');
  const outcome = recordDailyCompletion(input.latestStorage, {
    dateKey: input.dateKey,
    puzzleId: input.puzzle.id,
    stars,
    moves: input.moves,
    nowMs: getDailyClock().now(),
    attemptElapsedMs: input.attemptElapsedMs,
    enableFreezes: dailyPlusOn,
    hintUsed,
  });
  const awardsStones = dailyPlusOn && isFeatureEnabled('sanctuaries');
  const stonesEarned = outcome.isFirstCompletionToday && awardsStones && stars === 3 ? 1 : 0;
  return { stars, outcome, stonesEarned, hintUsed };
}

export async function finalizeDailyVictory(input: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly moves: number;
  readonly latestStorage: DailyStorageData;
  readonly attemptElapsedMs?: number;
  readonly hintUsed?: boolean;
  readonly onSolveRateLoaded: (pct: number | null) => void;
  readonly onLeaderboardLoaded?: (lb: DailyLeaderboardResult | null) => void;
}): Promise<{ readonly nextData: DailyStorageData; readonly summary: DailyOutcomeSummary }> {
  const { stars, outcome, stonesEarned, hintUsed } = computeOutcomeAndStones(input);
  await syncDailyOutcomeToServer({
    dateKey: input.dateKey,
    puzzle: input.puzzle,
    hintUsed,
    moves: input.moves,
    stars,
    stonesEarned,
    attemptElapsedMs: input.attemptElapsedMs,
    outcome,
  });
  void fetchDailySolveRate(input.dateKey).then(input.onSolveRateLoaded);
  if (input.onLeaderboardLoaded) {
    void fetchDailyLeaderboard(input.dateKey).then(input.onLeaderboardLoaded);
  }
  const summary = buildDailySummary({
    outcome,
    stars,
    moves: input.moves,
    optimum: input.puzzle.optimum,
    stonesEarned,
    families: input.puzzle.families,
    hintUsed,
  });
  return { nextData: outcome.nextData, summary };
}
