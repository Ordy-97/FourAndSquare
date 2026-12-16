import type { ParisWeekInfo } from './types.js';

const PARIS_TZ = 'Europe/Paris';
const DAY_MS = 24 * 60 * 60 * 1000;

interface ParisWallParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
  readonly weekdayIndex: number; // 0 = Mon .. 6 = Sun
}

const WEEKDAY_MAP: Readonly<Record<string, number>> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

const PARIS_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: PARIS_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function readPart(parts: readonly Intl.DateTimeFormatPart[], type: string): string {
  return parts.find((p) => p.type === type)?.value ?? '';
}

function getParisWallParts(utcMs: number): ParisWallParts {
  const parts = PARIS_FORMATTER.formatToParts(new Date(utcMs));
  const rawHour = Number(readPart(parts, 'hour'));
  return {
    year: Number(readPart(parts, 'year')),
    month: Number(readPart(parts, 'month')),
    day: Number(readPart(parts, 'day')),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(readPart(parts, 'minute')),
    second: Number(readPart(parts, 'second')),
    weekdayIndex: WEEKDAY_MAP[readPart(parts, 'weekday')] ?? 0,
  };
}

function parisWallToUtcMs(year: number, month: number, day: number): number {
  let guess = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  for (let i = 0; i < 3; i += 1) {
    const wall = getParisWallParts(guess);
    const wallAsUtc = Date.UTC(
      wall.year,
      wall.month - 1,
      wall.day,
      wall.hour,
      wall.minute,
      wall.second,
    );
    const targetAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0);
    const diff = targetAsUtc - wallAsUtc;
    if (diff === 0) break;
    guess += diff;
  }
  return guess;
}

function computeIsoWeekKey(year: number, month: number, day: number): string {
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function formatParisDayKey(nowMs: number): string {
  const w = getParisWallParts(nowMs);
  return `${w.year}-${String(w.month).padStart(2, '0')}-${String(w.day).padStart(2, '0')}`;
}

export function getParisWeekInfo(nowMs: number): ParisWeekInfo {
  const w = getParisWallParts(nowMs);
  const mondayUtc = new Date(Date.UTC(w.year, w.month - 1, w.day - w.weekdayIndex));
  const nextMondayUtc = new Date(mondayUtc.getTime() + 7 * DAY_MS);
  const startsAtMs = parisWallToUtcMs(
    mondayUtc.getUTCFullYear(),
    mondayUtc.getUTCMonth() + 1,
    mondayUtc.getUTCDate(),
  );
  const endsAtMs = parisWallToUtcMs(
    nextMondayUtc.getUTCFullYear(),
    nextMondayUtc.getUTCMonth() + 1,
    nextMondayUtc.getUTCDate(),
  );
  return {
    weekKey: computeIsoWeekKey(w.year, w.month, w.day),
    parisDayKey: formatParisDayKey(nowMs),
    startsAtIso: new Date(startsAtMs).toISOString(),
    endsAtIso: new Date(endsAtMs).toISOString(),
  };
}

export function computeRemainingWeekMs(endsAtIso: string, nowMs: number): number {
  const endsMs = Date.parse(endsAtIso);
  if (!Number.isFinite(endsMs)) return 0;
  return Math.max(0, endsMs - nowMs);
}
