import { computeDailyStars, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { useLeagueStore } from '../../league/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import type { DailyStorageData } from '../model/schema.js';
import { getDailyClock } from '../services/dailyClock.js';
import {
  fetchDailyLeaderboard,
  fetchDailySolveRate,
  submitDailyResult,
  type DailyLeaderboardResult,
} from '../services/dailyCommunityService.js';
import {
  recordDailyCompletion,
  type DailyCompletionOutcome,
} from '../services/dailyStreakService.js';
import { getDailyStorage } from '../storage/dailyStorage.js';
import { buildDailySummary, type DailyOutcomeSummary } from './dailyOutcomeSummary.js';

export type { DailyOutcomeSummary } from './dailyOutcomeSummary.js';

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
  void useLeagueStore.getState().recordAction('daily_win', `daily:${params.dateKey}`);
}

async function submitAndTrackFirstWin(p: {
  readonly dateKey: string;
  readonly moves: number;
  readonly stars: 1 | 2 | 3;
  readonly outcome: DailyCompletionOutcome;
}): Promise<void> {
  await submitDailyResult({
    dailyDate: p.dateKey,
    solved: true,
    moves: p.moves,
    stars: p.stars,
    attempts: p.outcome.todayRecord.attemptsToWin,
    totalTimeMs: p.outcome.todayRecord.totalTimeMs,
  });
  analyticsService.track({
    eventName: 'daily_completed',
    properties: {
      date: p.dateKey,
      moves: p.moves,
      stars: p.stars,
      attempts: p.outcome.todayRecord.attemptsToWin,
    },
  });
  if (p.outcome.streakChanged) {
    analyticsService.track({
      eventName: 'daily_streak',
      properties: { length: p.outcome.nextData.currentStreak },
    });
  }
}

async function applyFirstWinSideEffects(params: {
  readonly dateKey: string;
  readonly moves: number;
  readonly stars: 1 | 2 | 3;
  readonly stoneAmount: number;
  readonly outcome: DailyCompletionOutcome;
}): Promise<void> {
  await getDailyStorage().save(params.outcome.nextData);
  await useEconomyStore
    .getState()
    .creditDailyReward(
      params.outcome.coinsEarned,
      params.outcome.streakChest?.bonusId,
      params.outcome.streakChest?.bonusCount ?? 0,
    );
  await awardDailyStonesAndDiscovery({
    dateKey: params.dateKey,
    stoneAmount: params.stoneAmount,
    freezeEarned: params.outcome.freezeEarned,
    currentStreak: params.outcome.nextData.currentStreak,
  });
  await submitAndTrackFirstWin(params);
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
