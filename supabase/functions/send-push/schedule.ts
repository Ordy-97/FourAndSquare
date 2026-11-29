import type { PushSubscriptionRow } from './types.ts';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

interface LocalDateParts {
  readonly dateKey: string;
  readonly hour: number;
}

function formatWithOffset(now: Date, offsetMinutes: number): LocalDateParts {
  const shifted = new Date(now.getTime() + offsetMinutes * 60_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return { dateKey: `${y}-${m}-${d}`, hour: shifted.getUTCHours() };
}

export function getLocalDateParts(
  now: Date,
  timeZone: string,
  utcOffsetMinutes: number,
): LocalDateParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    const rawHour = Number(get('hour'));
    const hour = rawHour === 24 ? 0 : rawHour;
    const dateKey = `${get('year')}-${get('month')}-${get('day')}`;
    if (dateKey.length === 10 && Number.isFinite(hour)) return { dateKey, hour };
  } catch {
    // Fallback to stored numeric UTC offset when timezone string is unsupported
  }
  return formatWithOffset(now, utcOffsetMinutes);
}

export function computeDaysInactive(lastPlayedAt: string, nowMs: number): number {
  const parsed = Date.parse(lastPlayedAt);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, (nowMs - parsed) / ONE_DAY_MS);
}

export function isSubscriptionEligible(sub: PushSubscriptionRow, now: Date): boolean {
  if (!sub.is_enabled) return false;
  const localNow = getLocalDateParts(now, sub.timezone, sub.utc_offset_minutes);
  if (localNow.hour !== sub.preferred_hour) return false;

  const playedDate = Date.parse(sub.last_played_at);
  if (Number.isFinite(playedDate)) {
    const localPlayed = getLocalDateParts(
      new Date(playedDate),
      sub.timezone,
      sub.utc_offset_minutes,
    );
    if (localPlayed.dateKey === localNow.dateKey) return false;
  }

  if (sub.last_notified_at) {
    const notifiedMs = Date.parse(sub.last_notified_at);
    if (Number.isFinite(notifiedMs)) {
      const localNotified = getLocalDateParts(
        new Date(notifiedMs),
        sub.timezone,
        sub.utc_offset_minutes,
      );
      if (localNotified.dateKey === localNow.dateKey) return false;
      const daysInactive = computeDaysInactive(sub.last_played_at, now.getTime());
      if (daysInactive >= 14 && (now.getTime() - notifiedMs) / ONE_DAY_MS < 3) return false;
    }
  }
  return true;
}
