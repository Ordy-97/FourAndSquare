import { analyticsService } from '../../../services/analyticsService.js';
import { useEconomyStore } from '../../economy/index.js';
import { getDailyGiftEntry, type DailyGiftRewardSpec } from '../config/index.js';
import type { DailyGiftClaimResult } from '../model/index.js';
import { advanceDailyGiftState, canClaimDailyGift, getDayKey } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { executeEarnChest, type RewardsActionContext } from './chestActions.js';

async function grantDailyGiftReward(
  ctx: RewardsActionContext,
  reward: DailyGiftRewardSpec,
  multiplier: number,
  dayKey: string,
): Promise<Pick<DailyGiftClaimResult, 'coinsAdded' | 'bonusAdded' | 'chestResult'>> {
  const eco = useEconomyStore.getState();
  if (reward.type === 'coins') {
    const coinsAdded = reward.amount * multiplier;
    await eco.creditReward({ coins: coinsAdded, source: `dailyGift:${dayKey}` });
    return { coinsAdded, bonusAdded: null, chestResult: null };
  }
  if (reward.type === 'bonus') {
    const count = reward.count * multiplier;
    await eco.creditReward({ bonuses: { [reward.bonusId]: count }, source: `dailyGift:${dayKey}` });
    return { coinsAdded: 0, bonusAdded: { bonusId: reward.bonusId, count }, chestResult: null };
  }
  const chestResult = await executeEarnChest(ctx, {
    kind: 'or',
    source: 'dailyGift',
    sourceId: `dailyGift:${dayKey}`,
  });
  const coinsAdded =
    !chestResult.earned && chestResult.reason === 'full' ? (chestResult.convertedToCoins ?? 0) : 0;
  return { coinsAdded, bonusAdded: null, chestResult };
}

export async function executeClaimDailyGift(
  ctx: RewardsActionContext,
  options: { readonly doubled?: boolean } = {},
): Promise<DailyGiftClaimResult> {
  const nowMs = getRewardsClock().now();
  const current = ctx.getData();
  const dayKey = getDayKey(nowMs);
  if (!canClaimDailyGift(current.dailyGift, nowMs)) {
    return {
      claimed: false,
      dayIndex: current.dailyGift.lastClaimedDayIndex ?? current.dailyGift.nextDayIndex,
      doubled: false,
      coinsAdded: 0,
      bonusAdded: null,
      chestResult: null,
    };
  }
  const dayIndex = current.dailyGift.nextDayIndex;
  const entry = getDailyGiftEntry(dayIndex);
  const doubled = entry.reward.type !== 'chest' && Boolean(options.doubled);
  const nextDailyGift = advanceDailyGiftState(current.dailyGift, dayKey, doubled);
  await ctx.saveData({ ...current, dailyGift: nextDailyGift, lastSeenDayKey: dayKey });
  const granted = await grantDailyGiftReward(ctx, entry.reward, doubled ? 2 : 1, dayKey);
  analyticsService.track({
    eventName: 'reward_daily_gift_claimed',
    properties: { dayIndex, doubled },
  });
  return { claimed: true, dayIndex, doubled, ...granted };
}
