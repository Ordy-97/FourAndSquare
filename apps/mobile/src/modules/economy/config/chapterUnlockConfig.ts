export interface ChapterUnlockThreshold {
  readonly requiredStars: number;
  readonly coinsPrice: number;
}

export const CHAPTER_UNLOCK_CONFIG: Record<number, ChapterUnlockThreshold> = {
  2: { requiredStars: 9, coinsPrice: 500 },
  3: { requiredStars: 20, coinsPrice: 800 },
  4: { requiredStars: 38, coinsPrice: 1100 },
  5: { requiredStars: 56, coinsPrice: 1500 },
  6: { requiredStars: 74, coinsPrice: 1900 },
  7: { requiredStars: 92, coinsPrice: 2300 },
  8: { requiredStars: 110, coinsPrice: 2800 },
  // TODO(spec): Threshold for Chapter 9
  9: { requiredStars: 128, coinsPrice: 3400 },
};

export function getChapterUnlockThreshold(chapter: number): ChapterUnlockThreshold | null {
  return CHAPTER_UNLOCK_CONFIG[chapter] ?? null;
}
