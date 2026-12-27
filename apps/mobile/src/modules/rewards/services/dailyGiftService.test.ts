import { describe, expect, it } from 'vitest';
import { DEFAULT_DAILY_GIFT_STATE, type DailyGiftState } from '../model/index.js';
import { advanceDailyGiftState, canClaimDailyGift, getDailyGiftView } from './dailyGiftService.js';
import { getDayKey } from './dayKey.js';

function atLocalDay(day: number, hour = 10): number {
  return new Date(2026, 11, day, hour, 0, 0, 0).getTime();
}

describe('dailyGiftService', () => {
  it('starts existing players at day 1 claimable immediately and cycles back to day 1 after day 7', () => {
    let state: DailyGiftState = DEFAULT_DAILY_GIFT_STATE;
    expect(canClaimDailyGift(state, atLocalDay(1))).toBe(true);

    for (let d = 1; d <= 7; d += 1) {
      const now = atLocalDay(d);
      const view = getDailyGiftView(state, now);
      expect(view.dayIndex).toBe(d);
      expect(view.canClaim).toBe(true);
      state = advanceDailyGiftState(state, getDayKey(now), false);
      expect(canClaimDailyGift(state, now)).toBe(false);
    }

    // Next day cycles back to day 1
    expect(state.nextDayIndex).toBe(1);
    const day8 = getDailyGiftView(state, atLocalDay(8));
    expect(day8.dayIndex).toBe(1);
    expect(day8.canClaim).toBe(true);
  });

  it('does not reset on missed days and blocks claiming when clock goes backwards', () => {
    const claimedDay1 = advanceDailyGiftState(
      DEFAULT_DAILY_GIFT_STATE,
      getDayKey(atLocalDay(1)),
      false,
    );
    // Skip 4 days: resumes at day 2
    const afterSkip = getDailyGiftView(claimedDay1, atLocalDay(6));
    expect(afterSkip.dayIndex).toBe(2);
    expect(afterSkip.canClaim).toBe(true);
    // Clock goes backwards before lastClaimDayKey
    const beforeClaim = getDailyGiftView(claimedDay1, atLocalDay(1, 0) - 86_400_000);
    expect(beforeClaim.canClaim).toBe(false);
    // Crossing midnight enables next claim
    const midnight = new Date(2026, 11, 2, 0, 0, 0, 0).getTime();
    expect(canClaimDailyGift(claimedDay1, midnight)).toBe(true);
  });
});
