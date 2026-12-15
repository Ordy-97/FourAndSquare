import { computeDailyStars, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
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
  readonly stonesEarned: number;
  readonly freezeEarned: boolean;
  readonly streakChest: DailyStreakChestReward | null;
  readonly isFirstCompletionToday: boolean;
}

async function awardDailyStonesAndDiscovery(params: {
  readonly dateKey: string;
  readonly stoneAmount: number;
  readonly freezeEarned: boolean;
  readonly currentStreak: number;
}): Promise<void> {
  if (params.stoneAmount > 0) {
    const { refreshSanctuaryChapterContext } = await import('../../adventure/index.js');
    const ctx = await refreshSanctuaryChapterContext();
    await useSanctuaryStore
      .getState()
      .awardStones(
        { amount: params.stoneAmount, source: 'daily', attemptId: `daily:${params.dateKey}` },
        ctx,
      );
  }
  if (params.freezeEarned && isFeatureEnabled('discovery') && isFeatureEnabled('dailyPlus')) {
    await getDiscoveryService().enqueueDiscovery('streakFreeze');
  }
  if (params.currentStreak >= 7) {
    useAccountStore.getState().triggerReminder('streak7');
  }
}

async function applyFirstWinSideEffects(params: {
  readonly dateKey: string;
  readonly moves: number;
  readonly stars: 1 | 2 | 3;
  readonly stoneAmount: number;
  readonly outcome: DailyCompletionOutcome;
}): Promise<void> {
  const { dateKey, moves, stars, stoneAmount, outcome } = params;
  await getDailyStorage().save(outcome.nextData);
  await useEconomyStore
    .getState()
    .creditDailyReward(
      outcome.coinsEarned,
      outcome.streakChest?.bonusId,
      outcome.streakChest?.bonusCount ?? 0,
    );
  await awardDailyStonesAndDiscovery({
    dateKey,
    stoneAmount,
    freezeEarned: outcome.freezeEarned,
    currentStreak: outcome.nextData.currentStreak,
  });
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

function buildDailySummary(params: {
  readonly outcome: DailyCompletionOutcome;
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly optimum: number;
  readonly stonesEarned: number;
}): DailyOutcomeSummary {
  const { outcome, stars, moves, optimum, stonesEarned } = params;
  return {
    isVictory: true,
    stars,
    moves,
    optimum,
    attempts: outcome.todayRecord.attemptsToWin,
    streak: outcome.nextData.currentStreak,
    coinsEarned: outcome.coinsEarned,
    stonesEarned,
    freezeEarned: outcome.freezeEarned,
    streakChest: outcome.streakChest,
    isFirstCompletionToday: outcome.isFirstCompletionToday,
  };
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
  const dailyPlusOn = isFeatureEnabled('dailyPlus');
  const outcome = recordDailyCompletion(input.latestStorage, {
    dateKey: input.dateKey,
    puzzleId: input.puzzle.id,
    stars,
    moves: input.moves,
    nowMs: getDailyClock().now(),
    enableFreezes: dailyPlusOn,
  });
  const awardsStones = dailyPlusOn && isFeatureEnabled('sanctuaries');
  const stonesEarned = outcome.isFirstCompletionToday && awardsStones ? (stars === 3 ? 2 : 1) : 0;

  if (outcome.isFirstCompletionToday) {
    await applyFirstWinSideEffects({
      dateKey: input.dateKey,
      moves: input.moves,
      stars,
      stoneAmount: stonesEarned,
      outcome,
    });
  }
  void fetchDailySolveRate(input.dateKey).then(input.onSolveRateLoaded);
  const summary = buildDailySummary({
    outcome,
    stars,
    moves: input.moves,
    optimum: input.puzzle.optimum,
    stonesEarned,
  });
  return { nextData: outcome.nextData, summary };
}
