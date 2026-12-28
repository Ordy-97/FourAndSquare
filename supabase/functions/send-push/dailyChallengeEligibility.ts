import { pickContextualMessage } from './messages.ts';
import { computeDaysInactive, getLocalDateParts } from './schedule.ts';
import type { PushPayload, PushSubscriptionRow } from './types.ts';

export const DAILY_CHALLENGE_PUSH_HOUR = 13;
export const DAILY_CHALLENGE_UNLOCK_LEVEL = 4;
export const DAILY_CHALLENGE_TAG = 'fas-daily-challenge';

export interface DailyChallengeEligibilityInput {
  readonly sub: PushSubscriptionRow;
  readonly now: Date;
  readonly utcDateKey: string;
  readonly solvedDeviceIds: ReadonlySet<string>;
  readonly solvedUserIds: ReadonlySet<string>;
}

export function toUtcDateKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}

export function isDailyChallengeCandidate(
  sub: PushSubscriptionRow,
  now: Date,
  utcDateKey: string,
): boolean {
  if (!sub.is_enabled) return false;
  if (sub.current_level < DAILY_CHALLENGE_UNLOCK_LEVEL) return false;
  if (sub.last_daily_notified_date === utcDateKey) return false;
  const localNow = getLocalDateParts(now, sub.timezone, sub.utc_offset_minutes);
  return localNow.hour === DAILY_CHALLENGE_PUSH_HOUR;
}

export function isEligibleForDailyChallengePush(input: DailyChallengeEligibilityInput): boolean {
  const { sub, now, utcDateKey, solvedDeviceIds, solvedUserIds } = input;
  if (!isDailyChallengeCandidate(sub, now, utcDateKey)) return false;
  if (sub.device_id && solvedDeviceIds.has(sub.device_id)) return false;
  if (sub.user_id && solvedUserIds.has(sub.user_id)) return false;
  return true;
}

export function buildDailyChallengePushPayload(
  sub: PushSubscriptionRow,
  now: Date,
  random?: number,
): PushPayload {
  return pickContextualMessage(
    {
      locale: sub.locale === 'en' ? 'en' : 'fr',
      currentLevel: sub.current_level,
      winStreak: sub.win_streak,
      lives: sub.lives,
      isArenaUnlocked: sub.is_arena_unlocked,
      daysInactive: computeDaysInactive(sub.last_played_at, now.getTime()),
      lastMessageKey: sub.last_daily_message_key,
    },
    { scenario: 'daily_challenge', tag: DAILY_CHALLENGE_TAG, random },
  );
}
