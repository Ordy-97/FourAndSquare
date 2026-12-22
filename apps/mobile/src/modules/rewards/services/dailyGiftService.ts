import { getDailyGiftEntry, REWARDS_CONFIG, type DailyGiftRewardSpec } from '../config/index.js';
import type { DailyGiftState } from '../model/index.js';
import { compareDayKeys, getDayKey } from './dayKey.js';

export type DailyGiftCellStatus = 'claimed' | 'today' | 'upcoming';

export interface DailyGiftCellView {
  readonly dayIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  readonly status: DailyGiftCellStatus;
  readonly isTomorrow: boolean;
  readonly reward: DailyGiftRewardSpec;
}

export interface DailyGiftView {
  readonly dayIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  readonly canClaim: boolean;
  readonly todayReward: DailyGiftRewardSpec;
  readonly tomorrowReward: DailyGiftRewardSpec;
  readonly claimedToday: boolean;
  readonly cells: readonly DailyGiftCellView[];
}

export function canClaimDailyGift(state: DailyGiftState, nowMs: number): boolean {
  const todayKey = getDayKey(nowMs);
  if (state.lastClaimDayKey === null) return true;
  return compareDayKeys(todayKey, state.lastClaimDayKey) > 0;
}

function toDayIndex(value: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  const clamped = Math.min(7, Math.max(1, Math.floor(value)));
  return clamped as 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

function resolveDisplayDayIndex(
  state: DailyGiftState,
  canClaim: boolean,
  todayKey: string,
): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  if (!canClaim && state.lastClaimDayKey === todayKey && state.lastClaimedDayIndex !== null) {
    return toDayIndex(state.lastClaimedDayIndex);
  }
  return toDayIndex(state.nextDayIndex);
}

function resolveCellStatus(
  cellDay: number,
  displayDay: number,
  claimedToday: boolean,
): DailyGiftCellStatus {
  if (cellDay < displayDay) return 'claimed';
  if (cellDay === displayDay) return claimedToday ? 'claimed' : 'today';
  return 'upcoming';
}

export function getDailyGiftView(state: DailyGiftState, nowMs: number): DailyGiftView {
  const todayKey = getDayKey(nowMs);
  const canClaim = canClaimDailyGift(state, nowMs);
  const claimedToday = state.lastClaimDayKey === todayKey;
  const displayDay = resolveDisplayDayIndex(state, canClaim, todayKey);
  const tomorrowDay = ((displayDay % 7) + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
  const todayReward = getDailyGiftEntry(displayDay).reward;
  const tomorrowReward = getDailyGiftEntry(tomorrowDay).reward;
  const cells: DailyGiftCellView[] = REWARDS_CONFIG.dailyGift.map((entry) => ({
    dayIndex: entry.dayIndex,
    status: resolveCellStatus(entry.dayIndex, displayDay, claimedToday),
    isTomorrow: entry.dayIndex === tomorrowDay && displayDay < 7,
    reward: entry.reward,
  }));
  return {
    dayIndex: displayDay,
    canClaim,
    todayReward,
    tomorrowReward,
    claimedToday,
    cells,
  };
}

export function advanceDailyGiftState(
  state: DailyGiftState,
  dayKey: string,
  doubled: boolean,
): DailyGiftState {
  const claimedDay = state.nextDayIndex;
  const nextDayIndex = ((claimedDay % 7) + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
  return {
    nextDayIndex,
    lastClaimDayKey: dayKey,
    lastClaimedDayIndex: claimedDay,
    lastClaimedDoubled: doubled,
  };
}
