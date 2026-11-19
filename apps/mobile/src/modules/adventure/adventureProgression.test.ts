import { describe, expect, it } from 'vitest';
import {
  getActiveLevel,
  isChapterUnlocked,
  isLevelUnlocked,
  resolveNextActiveLevel,
  isLastLevelCompleted,
} from './services/progression.js';
import { LocalLevelRepository } from './services/levelRepository.js';

describe('Adventure Progression Logic', () => {
  it('isChapterUnlocked unlocks via free access, stars, or purchase', () => {
    // Free access (price = 0)
    expect(isChapterUnlocked(0, 0, 0, false)).toBe(true);

    // Locked chapter (requiredStars = 9, price = 500)
    expect(isChapterUnlocked(5, 100, 500, false)).toBe(false);

    // Unlocked by enough stars (>= 9)
    expect(isChapterUnlocked(9, 0, 500, false)).toBe(true);
    expect(isChapterUnlocked(12, 0, 500, false)).toBe(true);

    // Unlocked by purchase
    expect(isChapterUnlocked(0, 500, 500, true)).toBe(true);
  });

  it('isLevelUnlocked respects chapter lock and sequential completion', () => {
    // If chapter locked, level is locked
    expect(isLevelUnlocked(1, {}, false)).toBe(false);
    expect(isLevelUnlocked(2, { '1': { stars: 3 } }, false)).toBe(false);

    // Level 1 of unlocked chapter is always unlocked
    expect(isLevelUnlocked(1, {}, true)).toBe(true);

    // Level 2 locked if level 1 incomplete
    expect(isLevelUnlocked(2, {}, true)).toBe(false);
    expect(isLevelUnlocked(2, { '1': { stars: 0 } }, true)).toBe(false);

    // Level 2 unlocked when level 1 has at least 1 star
    expect(isLevelUnlocked(2, { '1': { stars: 1 } }, true)).toBe(true);
  });

  it('getActiveLevel derives the first incomplete level', async () => {
    const repo = new LocalLevelRepository();
    const levels = await repo.getAllLevels();

    // No level completed -> active is level 1
    const active1 = getActiveLevel(levels, {}, () => true);
    expect(active1?.number).toBe(1);

    // Levels 1 and 2 completed -> active is level 3
    const active3 = getActiveLevel(levels, { '1': { stars: 2 }, '2': { stars: 3 } }, () => true);
    expect(active3?.number).toBe(3);

    // When chapter 2 is locked and chapter 1 completed
    const activeChap1Done = getActiveLevel(
      levels,
      {
        '1': { stars: 3 },
        '2': { stars: 3 },
        '3': { stars: 3 },
        '4': { stars: 3 },
        '5': { stars: 3 },
        '6': { stars: 3 },
      },
      (chapterId) => chapterId === 'chapter-1',
    );
    expect(activeChap1Done?.number).toBe(6);
  });

  it('resolveNextActiveLevel returns furthest incomplete level on replay', async () => {
    const repo = new LocalLevelRepository();
    const levels = await repo.getAllLevels();

    // Player reached level 12 (1..11 completed) and replays level 6
    const comp1To11: Record<string, { stars: number }> = {};
    for (let i = 1; i <= 11; i++) comp1To11[String(i)] = { stars: 3 };

    const targetOnReplay = resolveNextActiveLevel(levels, comp1To11);
    expect(targetOnReplay?.number).toBe(12);

    // Player completes level 12
    comp1To11['12'] = { stars: 2 };
    const targetAfter12 = resolveNextActiveLevel(levels, comp1To11);
    expect(targetAfter12?.number).toBe(13);

    // All levels completed
    const compAll: Record<string, { stars: number }> = {};
    for (const lvl of levels) compAll[String(lvl.number)] = { stars: 3 };
    expect(resolveNextActiveLevel(levels, compAll)).toBeNull();
  });

  it('isLastLevelCompleted returns true only when the last level of the last chapter is won', async () => {
    const repo = new LocalLevelRepository();
    const chapters = await repo.getChapters();
    const lastChapter = chapters[chapters.length - 1];
    if (!lastChapter) throw new Error('Expected at least one chapter');
    const lastLevel = lastChapter.levels[lastChapter.levels.length - 1];
    if (!lastLevel) throw new Error('Expected at least one level');
    const lastLevelNum = lastLevel.number;
    const lastLevelId = lastLevel.id;

    // Empty completion
    expect(isLastLevelCompleted(chapters, {})).toBe(false);

    // Levels up to lastLevelNum - 1 completed, but not lastLevel
    const compPrior: Record<string, { stars: number }> = {};
    for (let i = 1; i < lastLevelNum; i++) compPrior[String(i)] = { stars: 3 };
    expect(isLastLevelCompleted(chapters, compPrior)).toBe(false);

    // Last level completed by number
    const compAll: Record<string, { stars: number }> = {
      ...compPrior,
      [String(lastLevelNum)]: { stars: 2 },
    };
    expect(isLastLevelCompleted(chapters, compAll)).toBe(true);

    // Last level completed by ID
    const compById: Record<string, { stars: number }> = {
      ...compPrior,
      [lastLevelId]: { stars: 1 },
    };
    expect(isLastLevelCompleted(chapters, compById)).toBe(true);

    // Last level with 0 stars
    const compZeroStars: Record<string, { stars: number }> = {
      ...compPrior,
      [lastLevelId]: { stars: 0 },
    };
    expect(isLastLevelCompleted(chapters, compZeroStars)).toBe(false);
  });
});
