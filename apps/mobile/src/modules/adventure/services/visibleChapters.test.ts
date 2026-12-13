import { describe, it, expect } from 'vitest';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { computeVisibleChapters } from './visibleChapters.js';

const stubTier = { cost: 2, nameKey: 't', rewardId: 'frame_ch1_ink', art: 'a.svg' };
const stubSanctuary: Chapter['sanctuary'] = {
  id: 'sanctuary-1',
  nameKey: 'n',
  loreKey: 'l',
  ruinArt: 'r.svg',
  ghostArt: 'g.svg',
  tiers: [stubTier, stubTier, stubTier, stubTier],
};

function makeChapter(num: number, startLevel: number, count: number): Chapter {
  const levels: AdventureLevel[] = Array.from({ length: count }, (_, idx) => {
    const n = startLevel + idx;
    return {
      id: `level-${n}`,
      number: n,
      chapterId: `chapter-${num}`,
      nameKey: `adventure.levels.${n}.name`,
      consumesLife: n > 5,
      showAids: false,
      pacing: 'rise',
      adaptiveStart: 2,
      config: parseLevelConfig({
        mode: 'normal',
        nbCol: 4,
        nbRow: 4,
        iaLevel: 2,
      }),
      tutorial: [],
    };
  });
  return {
    id: `chapter-${num}`,
    number: num,
    titleKey: `adventure.chapters.${num}.title`,
    colorKey: `chapter-${num}`,
    unlockRequirement: num === 1 ? null : { starsRequired: num * 10, coinsPrice: num * 300 },
    sanctuary: stubSanctuary,
    levels,
  };
}

const CHAPTERS: readonly Chapter[] = [
  makeChapter(1, 1, 6),
  makeChapter(2, 7, 6),
  makeChapter(3, 13, 10),
  makeChapter(4, 23, 10),
  makeChapter(5, 33, 10),
  makeChapter(6, 43, 10),
  makeChapter(7, 53, 10),
  makeChapter(8, 63, 10),
];

describe('computeVisibleChapters', () => {
  it('handles empty chapters list safely', () => {
    const res = computeVisibleChapters({
      chapters: [],
      completedLevels: {},
      isLevelUnlocked: () => false,
    });
    expect(res).toEqual({
      visibleChapters: [],
      hiddenChaptersCount: 0,
      currentChapterNumber: 1,
      nextRevealChapterNumber: null,
    });
  });

  it('shows chapters 1 and 2 (6 hidden) for a fresh player in chapter 1', () => {
    const res = computeVisibleChapters({
      chapters: CHAPTERS,
      completedLevels: {},
      isLevelUnlocked: (lvl) => lvl.number === 1,
    });
    expect(res.visibleChapters.map((c) => c.number)).toEqual([1, 2]);
    expect(res.hiddenChaptersCount).toBe(6);
    expect(res.currentChapterNumber).toBe(1);
    expect(res.nextRevealChapterNumber).toBe(2);
  });

  it('shows chapters 1 to 3 (5 hidden) while player is in chapter 2', () => {
    const res = computeVisibleChapters({
      chapters: CHAPTERS,
      completedLevels: { '6': { stars: 3 } },
      isLevelUnlocked: (lvl) => lvl.number <= 7,
    });
    expect(res.visibleChapters.map((c) => c.number)).toEqual([1, 2, 3]);
    expect(res.hiddenChaptersCount).toBe(5);
    expect(res.currentChapterNumber).toBe(2);
    expect(res.nextRevealChapterNumber).toBe(3);
  });

  it('shows only up to chapter 4 when player is in chapter 3', () => {
    const res = computeVisibleChapters({
      chapters: CHAPTERS,
      completedLevels: { '12': { stars: 3 } },
      isLevelUnlocked: (lvl) => lvl.number <= 14,
    });
    expect(res.visibleChapters.map((c) => c.number)).toEqual([1, 2, 3, 4]);
    expect(res.hiddenChaptersCount).toBe(4);
    expect(res.currentChapterNumber).toBe(3);
    expect(res.nextRevealChapterNumber).toBe(4);
  });

  it('shows all 8 chapters (0 hidden) when player reaches chapter 7 or completes level 72', () => {
    const ch7 = computeVisibleChapters({
      chapters: CHAPTERS,
      completedLevels: {},
      isLevelUnlocked: (lvl) => lvl.number <= 55,
    });
    expect(ch7.visibleChapters).toHaveLength(8);
    expect(ch7.hiddenChaptersCount).toBe(0);
    expect(ch7.nextRevealChapterNumber).toBeNull();

    const direct72 = computeVisibleChapters({
      chapters: CHAPTERS,
      completedLevels: { '72': { stars: 2 } },
      isLevelUnlocked: (lvl) => lvl.number === 1,
    });
    expect(direct72.visibleChapters).toHaveLength(8);
    expect(direct72.hiddenChaptersCount).toBe(0);
  });
});
