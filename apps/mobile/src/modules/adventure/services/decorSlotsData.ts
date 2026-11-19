export interface DecorSlotConfig {
  readonly fileKey: string;
  readonly id: string;
  readonly targetIndex: number;
  readonly isRight: boolean;
  readonly yOffsetDelta: number;
  readonly associatedLevelIndex?: number;
  readonly isAlwaysUnlocked?: boolean;
}

function makeLeft(ch: number, idx: number, lvl?: number, always?: boolean): DecorSlotConfig {
  return {
    fileKey: `chapter-${ch}`,
    id: `${ch}`,
    targetIndex: idx,
    isRight: false,
    yOffsetDelta: -8,
    associatedLevelIndex: lvl,
    isAlwaysUnlocked: always,
  };
}

function makeRight(key: string, idx: number, lvl?: number, always?: boolean): DecorSlotConfig {
  return {
    fileKey: key,
    id: key.replace('chapter-', ''),
    targetIndex: idx,
    isRight: true,
    yOffsetDelta: 0,
    associatedLevelIndex: lvl,
    isAlwaysUnlocked: always,
  };
}

export const CHAPTER_DECOR_SLOTS: Record<number, readonly DecorSlotConfig[]> = {
  1: [makeLeft(1, 1, undefined, true), makeRight('chapter-1-bis', 3.5, undefined, true)],
  2: [makeLeft(2, 1, 1), makeRight('chapter-2-bis', 3.5, 3)],
  3: [
    makeLeft(3, 1, 1),
    makeRight('chapter-31-bis', 3.5, 3),
    {
      fileKey: 'chapter-32-bis',
      id: '32-bis',
      targetIndex: 6,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 6,
    },
    makeRight('chapter-33-bis', 8.5, 8),
  ],
  4: [makeLeft(4, 2, 2), makeRight('chapter-4-bis', 6, 6)],
  5: [makeLeft(5, 2, 2), makeRight('chapter-5-bis', 6, 6)],
  6: [makeLeft(6, 2, 2), makeRight('chapter-6-bis', 6, 6)],
  7: [makeLeft(7, 2, 2), makeRight('chapter-7-bis', 6, 6)],
  8: [makeLeft(8, 2, 2), makeRight('chapter-8-bis', 6, 6)],
};
