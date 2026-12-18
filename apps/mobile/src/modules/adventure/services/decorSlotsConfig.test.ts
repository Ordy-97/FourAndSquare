import { describe, expect, it } from 'vitest';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { CHAPTER_DECOR_SLOTS, computeSlotTop, isSlotUnlocked } from './decorSlotsConfig.js';

const stubTier = { cost: 2, nameKey: 't', rewardId: 'frame_ch1_ink', art: 'a.svg' };
const stubSanctuary: Chapter['sanctuary'] = {
  id: 'sanctuary-1',
  nameKey: 'n',
  loreKey: 'l',
  ruinArt: 'r.svg',
  ghostArt: 'g.svg',
  tiers: [stubTier, stubTier, stubTier, stubTier],
};

function makeMockChapter(number: number, levelNumbers: readonly number[]): Chapter {
  return {
    id: `chapter-${number}`,
    number,
    titleKey: `adventure.chapters.${number}.title`,
    colorKey: `chapter-${number}`,
    unlockRequirement: number === 1 ? null : { starsRequired: 10, coinsPrice: 50 },
    sanctuary: stubSanctuary,
    levels: levelNumbers.map((num) => ({
      id: `level-${num}`,
      number: num,
    })) as unknown as AdventureLevel[],
  };
}

describe('decorSlotsConfig', () => {
  it('defines the expected number of slots per chapter', () => {
    expect(CHAPTER_DECOR_SLOTS[1]).toHaveLength(2);
    expect(CHAPTER_DECOR_SLOTS[2]).toHaveLength(2);
    expect(CHAPTER_DECOR_SLOTS[3]).toHaveLength(4);
    expect(CHAPTER_DECOR_SLOTS[4]).toHaveLength(4);
    expect(CHAPTER_DECOR_SLOTS[5]).toHaveLength(4);
    expect(CHAPTER_DECOR_SLOTS[6]).toHaveLength(4);
    expect(CHAPTER_DECOR_SLOTS[7]).toHaveLength(4);
    expect(CHAPTER_DECOR_SLOTS[8]).toHaveLength(4);
  });

  it('computes slot top offset for integer and interpolated node positions', () => {
    const positions = [
      { levelIndex: 0, xPercent: 50, yOffsetPx: 0 },
      { levelIndex: 1, xPercent: 75, yOffsetPx: 88 },
      { levelIndex: 2, xPercent: 50, yOffsetPx: 176 },
      { levelIndex: 3, xPercent: 25, yOffsetPx: 264 },
      { levelIndex: 4, xPercent: 50, yOffsetPx: 352 },
    ];

    expect(computeSlotTop(positions, 1, -8)).toBe(80);
    // targetIndex 3.5 -> average between 264 and 352 = 308 + 12 = 320
    expect(computeSlotTop(positions, 3.5, 12)).toBe(320);
    // fallback if positions empty
    expect(computeSlotTop([], 2, 0)).toBe(0);
  });

  describe('isSlotUnlocked', () => {
    it('always unlocks Chapter 1 decors regardless of player progress', () => {
      const chapter1 = makeMockChapter(1, [1, 2, 3, 4, 5, 6]);
      const slot = CHAPTER_DECOR_SLOTS[1]?.[0];
      expect(slot).toBeDefined();
      if (!slot) return;

      const isUnlocked = isSlotUnlocked(slot, chapter1, () => false);
      expect(isUnlocked).toBe(true);
    });

    it('unlocks Chapter 2/3 decor only if closest level is unlocked', () => {
      const chapter2 = makeMockChapter(2, [7, 8, 9, 10, 11, 12]);
      const slot8 = CHAPTER_DECOR_SLOTS[2]?.find((s) => s.associatedLevelIndex === 1);
      expect(slot8).toBeDefined();
      if (!slot8) return;

      const locked = isSlotUnlocked(slot8, chapter2, (lvl) => lvl.number < 8);
      expect(locked).toBe(false);

      const unlocked = isSlotUnlocked(slot8, chapter2, (lvl) => lvl.number <= 8);
      expect(unlocked).toBe(true);
    });
  });
});
