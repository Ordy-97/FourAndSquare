import {
  LEAGUE_DIVISION_FRAME_IDS,
  LEAGUE_MASTER_BADGE_ID,
  type LeagueDivisionId,
} from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useAccountStore } from '../../account/index.js';
import { getCosmeticsService } from '../../cosmetics/index.js';
import { getDiscoveryService } from '../../discovery/index.js';
import { useEconomyStore } from '../../economy/index.js';
import type { LeagueDashboard, LeagueLocalData, LeaguePendingResult } from '../model/schema.js';

async function grantDivisionCosmetics(divisions: readonly LeagueDivisionId[]): Promise<void> {
  const cosmetics = getCosmeticsService();
  for (const div of divisions) {
    await cosmetics.grantCosmetic(LEAGUE_DIVISION_FRAME_IDS[div], 'league');
    if (div === 'maitre') {
      await cosmetics.grantCosmetic(LEAGUE_MASTER_BADGE_ID, 'league');
    }
  }
}

export async function persistLeagueRewardsBeforeDisplay(
  data: LeagueLocalData,
  dashboard: LeagueDashboard,
): Promise<LeagueLocalData> {
  await grantDivisionCosmetics(dashboard.unlockedDivisions);
  const pending = dashboard.pendingResult;
  if (!pending) return data;

  for (const cosmeticId of pending.rewardCosmeticIds) {
    await getCosmeticsService().grantCosmetic(cosmeticId, 'league');
  }

  const alreadyClaimed = data.claimedRewardWeekKeys.includes(pending.weekKey);
  if (!alreadyClaimed && pending.rewardCoins > 0) {
    await useEconomyStore.getState().creditDailyReward(pending.rewardCoins);
  }

  const nextClaimed = alreadyClaimed
    ? data.claimedRewardWeekKeys
    : [...data.claimedRewardWeekKeys, pending.weekKey];
  return { ...data, claimedRewardWeekKeys: nextClaimed };
}

function trackWeekJoinIfNeeded(
  prevLastJoined: string | null,
  dashboard: LeagueDashboard,
  joinedWeekKey: string | null,
): string | null {
  const weekToTrack = joinedWeekKey ?? (dashboard.group ? dashboard.week.weekKey : null);
  if (!weekToTrack || prevLastJoined === weekToTrack) return prevLastJoined;
  analyticsService.track({
    eventName: 'league_week_joined',
    properties: { division: dashboard.division },
  });
  return weekToTrack;
}

async function triggerEndOfWeekPrompts(dashboard: LeagueDashboard): Promise<void> {
  const pending = dashboard.pendingResult;
  if (!pending) return;
  if (isFeatureEnabled('discovery')) {
    await getDiscoveryService().enqueueDiscovery('league', {
      division: pending.nextDivision,
    });
  }
  if (pending.outcome === 'promoted') {
    useAccountStore.getState().triggerReminder('leaguePromotion');
  }
}

export async function applyDashboardPostEffects(
  prev: LeagueLocalData,
  dashboard: LeagueDashboard,
  joinedWeekKey: string | null,
): Promise<LeagueLocalData> {
  const withRewards = await persistLeagueRewardsBeforeDisplay(prev, dashboard);
  const lastJoinedWeekKey = trackWeekJoinIfNeeded(
    withRewards.lastJoinedWeekKey,
    dashboard,
    joinedWeekKey,
  );
  await triggerEndOfWeekPrompts(dashboard);
  const hasPlayedWeek =
    withRewards.hasPlayedWeek || dashboard.hasPlayedWeek || Boolean(dashboard.pendingResult);

  return {
    ...withRewards,
    hasPlayedWeek,
    division: dashboard.division,
    lastJoinedWeekKey,
    cachedDashboard: dashboard,
  };
}

export function emitLeagueResultViewed(result: LeaguePendingResult): void {
  analyticsService.track({
    eventName: 'league_week_result',
    properties: {
      division: result.nextDivision,
      rank: result.finalRank,
      outcome: result.outcome,
    },
  });
}
