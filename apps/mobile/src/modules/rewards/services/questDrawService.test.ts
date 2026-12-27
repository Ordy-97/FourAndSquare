import { describe, expect, it } from 'vitest';
import { DEFAULT_QUESTS_STATE } from '../model/index.js';
import { buildQuestsView, drawDailyQuests, ensureQuestsForDay } from './questDrawService.js';
import { applyQuestEvent, markQuestClaimed } from './questEvents.js';

describe('questDrawService & questEvents', () => {
  it('draws 3 unique deterministic quests and excludes unavailable ones', () => {
    const restricted = { dailyAccessible: false, onlineUnlocked: false, hasBonusInBag: false };
    const first = drawDailyQuests('2026-12-22', 'device-1', restricted);
    const second = drawDailyQuests('2026-12-22', 'device-1', restricted);
    expect(first).toEqual(second);
    expect(first.length).toBe(3);
    expect(new Set(first.map((q) => q.id)).size).toBe(3);
    expect(first.map((q) => q.id).sort()).toEqual(['formSquares', 'threeStars', 'winLevels']);
  });

  it('tracks idempotent events, resets on new day, and grants silver chest once when all 3 are claimed', () => {
    const day1 = new Date(2026, 11, 22, 10, 0, 0, 0).getTime();
    const initial = ensureQuestsForDay(DEFAULT_QUESTS_STATE, {
      nowMs: day1,
      installationId: 'dev-a',
      availability: { dailyAccessible: false, onlineUnlocked: false, hasBonusInBag: false },
    });

    const w1 = applyQuestEvent(initial, { type: 'adventureWin', eventId: 'att-1', stars: 2 });
    const dup = applyQuestEvent(w1.quests, { type: 'adventureWin', eventId: 'att-1', stars: 2 });
    expect(dup.changed).toBe(false);

    const w2 = applyQuestEvent(w1.quests, { type: 'adventureWin', eventId: 'att-2', stars: 3 });
    expect(w2.newlyCompletedIds).toContain('winLevels');
    expect(w2.newlyCompletedIds).toContain('threeStars');

    const sq = applyQuestEvent(w2.quests, { type: 'squaresFormed', eventId: 'sq-1', count: 12 });
    expect(sq.newlyCompletedIds).toContain('formSquares');

    const c1 = markQuestClaimed(sq.quests, 'winLevels');
    expect(c1.shouldAwardDailyChest).toBe(false);
    const c2 = markQuestClaimed(c1.quests, 'threeStars');
    expect(c2.shouldAwardDailyChest).toBe(false);
    const c3 = markQuestClaimed(c2.quests, 'formSquares');
    expect(c3.shouldAwardDailyChest).toBe(true);
    expect(c3.quests.dailyChestClaimed).toBe(true);

    // Repeating claim yields nothing
    const c3Dup = markQuestClaimed(c3.quests, 'formSquares');
    expect(c3Dup.coins).toBe(0);
    expect(c3Dup.shouldAwardDailyChest).toBe(false);

    // New day resets quests cleanly
    const day2 = ensureQuestsForDay(sq.quests, {
      nowMs: day1 + 86_400_000,
      installationId: 'dev-a',
      availability: { dailyAccessible: true, onlineUnlocked: true, hasBonusInBag: true },
    });
    expect(day2.dayKey).toBe('2026-12-23');
    expect(buildQuestsView(day2).claimedCount).toBe(0);
    expect(day2.dailyChestClaimed).toBe(false);
  });
});
