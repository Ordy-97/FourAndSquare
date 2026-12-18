import { describe, expect, it } from 'vitest';
import {
  LEAGUE_DAILY_POINTS_CAP,
  LEAGUE_SALON_AI_DAILY_WIN_CAP,
  LEAGUE_SMALL_GROUP_PROMOTION_POINTS,
  computeCappedAward,
  computeMemberZone,
  computeRemainingWeekMs,
  computeWeekCloseOutcomes,
  getActionBasePoints,
  getParisWeekInfo,
  sortLeagueMembers,
} from './index.js';
import type { LeagueDivisionId } from './types.js';

describe('league — Paris week boundaries', () => {
  it('computes Monday 00:00 to next Monday 00:00 in Europe/Paris across winter CET', () => {
    const wed = Date.UTC(2026, 11, 16, 12, 0, 0); // Wed Dec 16, 2026 (CET = UTC+1)
    const info = getParisWeekInfo(wed);
    expect(info.weekKey).toBe('2026-W51');
    expect(info.parisDayKey).toBe('2026-12-16');
    expect(info.startsAtIso).toBe('2026-12-13T23:00:00.000Z');
    expect(info.endsAtIso).toBe('2026-12-20T23:00:00.000Z');
  });

  it('handles Sunday 23:30 Paris time vs Monday 00:05 Paris time in summer CEST', () => {
    // 2026-06-14 is Sunday in CEST (UTC+2): 21:30Z = 23:30 Paris
    const sunNight = Date.UTC(2026, 5, 14, 21, 30, 0);
    const monMorning = Date.UTC(2026, 5, 14, 22, 5, 0); // 00:05 Paris Monday
    expect(getParisWeekInfo(sunNight).weekKey).toBe('2026-W24');
    expect(getParisWeekInfo(monMorning).weekKey).toBe('2026-W25');
    expect(computeRemainingWeekMs(getParisWeekInfo(sunNight).endsAtIso, sunNight)).toBe(
      30 * 60 * 1000,
    );
  });
});

describe('league — scoring, caps & tie-breaks', () => {
  it('enforces daily 300 cap and 10/day salon AI win cap', () => {
    expect(getActionBasePoints('adventure_win')).toBe(10);
    expect(getActionBasePoints('daily_win')).toBe(15);
    expect(
      computeCappedAward({
        actionType: 'daily_win',
        dailyPointsUsed: LEAGUE_DAILY_POINTS_CAP - 5,
        hourlyPointsUsed: 0,
        hourlyEventsCount: 1,
        salonAiWinsToday: 0,
      }),
    ).toBe(5);
    expect(
      computeCappedAward({
        actionType: 'salon_ai_win',
        dailyPointsUsed: 50,
        hourlyPointsUsed: 50,
        hourlyEventsCount: 10,
        salonAiWinsToday: LEAGUE_SALON_AI_DAILY_WIN_CAP,
      }),
    ).toBe(0);
  });

  it('breaks ties by who reached the point total first (lastPointsAtMs ASC)', () => {
    const sorted = sortLeagueMembers([
      { playerId: 'b', points: 40, lastPointsAtMs: 2000, joinedAtMs: 500 },
      { playerId: 'a', points: 40, lastPointsAtMs: 1000, joinedAtMs: 900 },
      { playerId: 'c', points: 50, lastPointsAtMs: 3000, joinedAtMs: 1000 },
    ]);
    expect(sorted.map((m) => m.playerId)).toEqual(['c', 'a', 'b']);
  });
});

describe('league — division zones & week close rules', () => {
  it('assigns promotion and relegation zones accurately for standard groups (>= 8)', () => {
    expect(computeMemberZone(1, 20, 'point')).toBe('promotion');
    expect(computeMemberZone(19, 20, 'point')).toBe('safe'); // point never relegates
    expect(computeMemberZone(5, 20, 'segment')).toBe('promotion');
    expect(computeMemberZone(18, 20, 'segment')).toBe('relegation');
    expect(computeMemberZone(4, 20, 'grille')).toBe('safe'); // grille promotes top 3
    expect(computeMemberZone(1, 20, 'maitre')).toBe('safe'); // maitre never promotes
    expect(computeMemberZone(18, 20, 'maitre')).toBe('relegation');
  });

  it('handles small groups (< 8) with threshold promotion and zero relegation', () => {
    const members = [
      {
        playerId: 'p1',
        points: LEAGUE_SMALL_GROUP_PROMOTION_POINTS,
        lastPointsAtMs: 1,
        joinedAtMs: 1,
      },
      { playerId: 'p2', points: 20, lastPointsAtMs: 2, joinedAtMs: 2 },
      { playerId: 'p3', points: 0, lastPointsAtMs: 3, joinedAtMs: 3 },
    ];
    const outcomes = computeWeekCloseOutcomes({
      division: 'segment',
      members,
      unlockedByPlayer: new Map<string, ReadonlySet<LeagueDivisionId>>([
        ['p1', new Set(['point', 'segment'])],
      ]),
    });
    expect(outcomes[0]).toMatchObject({
      playerId: 'p1',
      finalRank: 1,
      outcome: 'promoted',
      nextDivision: 'coin',
      rewardCoins: 150,
      rewardCosmeticIds: ['frame_league_coin'],
    });
    expect(outcomes[1]?.outcome).toBe('stayed');
    expect(outcomes[2]).toMatchObject({ outcome: 'stayed', rewardCoins: 0 });
  });

  it('awards Master badge upon promoting to maitre', () => {
    const members = Array.from({ length: 8 }, (_, idx) => ({
      playerId: `p${idx + 1}`,
      points: 100 - idx * 10,
      lastPointsAtMs: idx,
      joinedAtMs: idx,
    }));
    const outcomes = computeWeekCloseOutcomes({
      division: 'grille',
      members,
      unlockedByPlayer: new Map(),
    });
    expect(outcomes[0]?.nextDivision).toBe('maitre');
    expect(outcomes[0]?.rewardCosmeticIds).toEqual(['frame_league_maitre', 'badge_league_maitre']);
    expect(outcomes[7]?.outcome).toBe('relegated');
    expect(outcomes[7]?.nextDivision).toBe('carre');
  });
});
