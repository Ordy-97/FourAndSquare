import { computeDailyStars, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import type { DailyStreakChestReward } from '../config/dailyConfig.js';
import type { DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import { fetchDailySolveRate, submitDailyResult } from '../services/dailyCommunityService.js';
import {
  recordDailyCompletion,
  type DailyCompletionOutcome,
} from '../services/dailyStreakService.js';
import { getDailyStorage } from '../storage/dailyStorage.js';

export interface DailyOutcomeSummary {
  readonly isVictory: boolean;
  readonly stars: 0 | 1 | 2 | 3;
  readonly moves: number;
  readonly optimum: number;
  readonly attempts: number;
  readonly streak: number;
  readonly coinsEarned: number;
  readonly streakChest: DailyStreakChestReward | null;
  readonly isFirstCompletionToday: boolean;
}

async function applyFirstWinSideEffects(
  dateKey: string,
  moves: number,
  stars: 1 | 2 | 3,
  outcome: DailyCompletionOutcome,
): Promise<void> {
  await getDailyStorage().save(outcome.nextData);
  await useEconomyStore
    .getState()
    .creditDailyReward(
      outcome.coinsEarned,
      outcome.streakChest?.bonusId,
      outcome.streakChest?.bonusCount ?? 0,
    );
  if (isFeatureEnabled('sanctuaries')) {
    const stoneAmount = stars === 3 ? 2 : 1;
    await useSanctuaryStore.getState().awardStones({
      amount: stoneAmount,
      source: 'daily',
      attemptId: `daily:${dateKey}`,
    });
  }
  void submitDailyResult({
    dailyDate: dateKey,
    solved: true,
    moves,
    stars,
    attempts: outcome.todayRecord.attemptsToWin,
  });
  analyticsService.track({
    eventName: 'daily_completed',
    properties: { date: dateKey, moves, stars, attempts: outcome.todayRecord.attemptsToWin },
  });
  if (outcome.streakChanged) {
    analyticsService.track({
      eventName: 'daily_streak',
      properties: { length: outcome.nextData.currentStreak },
    });
  }
}

export async function finalizeDailyVictory(input: {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly moves: number;
  readonly latestStorage: DailyStorageData;
  readonly onSolveRateLoaded: (pct: number | null) => void;
}): Promise<{ readonly nextData: DailyStorageData; readonly summary: DailyOutcomeSummary }> {
  const rawStars = computeDailyStars(input.moves, input.puzzle.optimum, input.puzzle.coups);
  const stars = (rawStars > 0 ? rawStars : 1) as 1 | 2 | 3;
  const outcome = recordDailyCompletion(input.latestStorage, {
    dateKey: input.dateKey,
    puzzleId: input.puzzle.id,
    stars,
    moves: input.moves,
    nowMs: getDailyClock().now(),
  });

  if (outcome.isFirstCompletionToday) {
    await applyFirstWinSideEffects(input.dateKey, input.moves, stars, outcome);
  }
  void fetchDailySolveRate(input.dateKey).then(input.onSolveRateLoaded);

  return {
    nextData: outcome.nextData,
    summary: {
      isVictory: true,
      stars,
      moves: input.moves,
      optimum: input.puzzle.optimum,
      attempts: outcome.todayRecord.attemptsToWin,
      streak: outcome.nextData.currentStreak,
      coinsEarned: outcome.coinsEarned,
      streakChest: outcome.streakChest,
      isFirstCompletionToday: outcome.isFirstCompletionToday,
    },
  };
}
