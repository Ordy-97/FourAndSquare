import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { useLeagueStore } from '../../league/index.js';
import { useRewardsStore } from '../../rewards/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { submitDailyResult } from '../services/dailyCommunityService.js';
import type { DailyCompletionOutcome } from '../services/dailyStreakService.js';
import { getDailyStorage } from '../storage/dailyStorage.js';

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
  if (isFeatureEnabled('rewards')) {
    void useRewardsStore.getState().recordQuestEvent({
      type: 'dailyChallengeDone',
      eventId: `daily:${params.dateKey}`,
    });
  }
}

export interface FirstWinSideEffectsParams {
  readonly dateKey: string;
  readonly puzzleId: string;
  readonly family: string;
  readonly hintUsed: boolean;
  readonly moves: number;
  readonly stars: 1 | 2 | 3;
  readonly stoneAmount: number;
  readonly outcome: DailyCompletionOutcome;
}

async function submitAndTrackFirstWin(p: FirstWinSideEffectsParams): Promise<void> {
  await submitDailyResult({
    dailyDate: p.dateKey,
    solved: true,
    moves: p.moves,
    stars: p.stars,
    attempts: p.outcome.todayRecord.attemptsToWin,
    totalTimeMs: p.outcome.todayRecord.totalTimeMs,
    puzzleId: p.puzzleId,
    family: p.family,
    hintUsed: p.hintUsed,
  });
  analyticsService.track({
    eventName: 'daily_completed',
    properties: {
      date: p.dateKey,
      puzzle_id: p.puzzleId,
      family: p.family,
      hint_used: p.hintUsed,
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

export async function applyFirstWinSideEffects(params: FirstWinSideEffectsParams): Promise<void> {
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
