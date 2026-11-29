import { describe, expect, it } from 'vitest';
import { CHAPTER_UNLOCK_CONFIG, getChapterUnlockThreshold } from './chapterUnlockConfig.js';

describe('chapterUnlockConfig', () => {
  it('defines the required thresholds for all chapters', () => {
    expect(CHAPTER_UNLOCK_CONFIG[2]).toEqual({ requiredStars: 9, coinsPrice: 500 });
    expect(CHAPTER_UNLOCK_CONFIG[3]).toEqual({ requiredStars: 20, coinsPrice: 800 });
    expect(CHAPTER_UNLOCK_CONFIG[4]).toEqual({ requiredStars: 38, coinsPrice: 1100 });
    expect(CHAPTER_UNLOCK_CONFIG[5]).toEqual({ requiredStars: 56, coinsPrice: 1500 });
    expect(CHAPTER_UNLOCK_CONFIG[6]).toEqual({ requiredStars: 74, coinsPrice: 1900 });
    expect(CHAPTER_UNLOCK_CONFIG[7]).toEqual({ requiredStars: 92, coinsPrice: 2300 });
    expect(CHAPTER_UNLOCK_CONFIG[8]).toEqual({ requiredStars: 110, coinsPrice: 2800 });
    expect(CHAPTER_UNLOCK_CONFIG[9]).toEqual({ requiredStars: 128, coinsPrice: 3400 });
  });

  it('getChapterUnlockThreshold returns correct threshold or null', () => {
    expect(getChapterUnlockThreshold(4)).toEqual({ requiredStars: 38, coinsPrice: 1100 });
    expect(getChapterUnlockThreshold(99)).toBeNull();
  });
});
