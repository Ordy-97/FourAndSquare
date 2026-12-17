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

async function syncReplayDailyResult(
  dateKey: string,
  outcome: ReturnType<typeof recordDailyCompletion>,
  attemptElapsedMs?: number,
): Promise<void> {
  await submitDailyResult({
    dailyDate: dateKey,
    solved: true,
    moves: outcome.todayRecord.moves,
    stars: outcome.todayRecord.stars as 1 | 2 | 3,
    attempts: outcome.todayRecord.attemptsToWin,
    totalTimeMs:
      outcome.todayRecord.totalTimeMs ?? Math.max(1, Math.round(attemptElapsedMs ?? 1000)),
  });
}

export async function finalizeDailyVictory(input: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly moves: number;
  readonly latestStorage: DailyStorageData;
  readonly attemptElapsedMs?: number;
  readonly onSolveRateLoaded: (pct: number | null) => void;
  readonly onLeaderboardLoaded?: (lb: DailyLeaderboardResult | null) => void;
}): Promise<{ readonly nextData: DailyStorageData; readonly summary: DailyOutcomeSummary }> {
  const rawStars = computeDailyStars(input.moves, input.puzzle.optimum, input.puzzle.coups);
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
  });
  const awardsStones = dailyPlusOn && isFeatureEnabled('sanctuaries');
  const stonesEarned = outcome.isFirstCompletionToday && awardsStones && stars === 3 ? 1 : 0;
  if (outcome.isFirstCompletionToday) {
    await applyFirstWinSideEffects({
      dateKey: input.dateKey,
      moves: input.moves,
      stars,
      stoneAmount: stonesEarned,
      outcome,
    });
  } else {
    await syncReplayDailyResult(input.dateKey, outcome, input.attemptElapsedMs);
  }
  void fetchDailySolveRate(input.dateKey).then(input.onSolveRateLoaded);
  if (input.onLeaderboardLoaded)
    void fetchDailyLeaderboard(input.dateKey).then(input.onLeaderboardLoaded);
  const summary = buildDailySummary({
    outcome,
    stars,
    moves: input.moves,
    optimum: input.puzzle.optimum,
    stonesEarned,
  });
  return { nextData: outcome.nextData, summary };
}
