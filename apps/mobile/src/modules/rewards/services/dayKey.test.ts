import { describe, expect, it } from 'vitest';
import {
  compareDayKeys,
  formatCountdownClock,
  formatDurationShort,
  getDayKey,
  getMsUntilNextDay,
} from './dayKey.js';

describe('dayKey', () => {
  it('formats local date as YYYY-MM-DD around midnight', () => {
    const beforeMidnight = new Date(2026, 11, 22, 23, 59, 59, 999).getTime();
    const atMidnight = new Date(2026, 11, 23, 0, 0, 0, 0).getTime();
    expect(getDayKey(beforeMidnight)).toBe('2026-12-22');
    expect(getDayKey(atMidnight)).toBe('2026-12-23');
    expect(compareDayKeys('2026-12-22', '2026-12-23')).toBe(-1);
    expect(compareDayKeys('2026-12-23', '2026-12-23')).toBe(0);
    expect(compareDayKeys('2026-12-24', '2026-12-23')).toBe(1);
  });

  it('handles spring and autumn DST boundaries cleanly', () => {
    const springDst = new Date(2026, 2, 29, 3, 30, 0, 0).getTime();
    const autumnDst = new Date(2026, 9, 25, 2, 30, 0, 0).getTime();
    expect(getDayKey(springDst)).toBe('2026-03-29');
    expect(getDayKey(autumnDst)).toBe('2026-10-25');
    expect(getMsUntilNextDay(new Date(2026, 2, 29, 0, 0, 0, 0).getTime())).toBeGreaterThan(0);
    expect(getMsUntilNextDay(new Date(2026, 9, 25, 0, 0, 0, 0).getTime())).toBeGreaterThan(0);
  });

  it('computes milliseconds until next local midnight and formats durations', () => {
    const t = new Date(2026, 5, 10, 17, 48, 0, 0).getTime();
    expect(getMsUntilNextDay(t)).toBe((6 * 60 + 12) * 60_000);
    expect(formatDurationShort(getMsUntilNextDay(t))).toBe('6 h 12');
    expect(formatDurationShort(42 * 60_000)).toBe('42 min');
    expect(formatDurationShort(2 * 3600_000)).toBe('2 h');
    expect(formatCountdownClock(42 * 60_000 + 10_000)).toBe('42:10');
    expect(formatCountdownClock(3 * 3600_000 + 5_000)).toBe('3:00:05');
  });
});
