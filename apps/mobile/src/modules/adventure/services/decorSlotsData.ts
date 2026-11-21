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

function makeFourSlots(ch: number): readonly DecorSlotConfig[] {
  return [
    makeLeft(ch, 1, 1),
    makeRight(`chapter-${ch}1-bis`, 3.5, 3),
    {
      fileKey: `chapter-${ch}2-bis`,
      id: `${ch}2-bis`,
      targetIndex: 6,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 6,
    },
    makeRight(`chapter-${ch}3-bis`, 8.5, 8),
  ];
}

export const CHAPTER_DECOR_SLOTS: Record<number, readonly DecorSlotConfig[]> = {
  1: [makeLeft(1, 1, undefined, true), makeRight('chapter-1-bis', 3.5, undefined, true)],
  2: [makeLeft(2, 1, 1), makeRight('chapter-2-bis', 3.5, 3)],
  3: makeFourSlots(3),
  4: makeFourSlots(4),
  5: makeFourSlots(5),
  6: makeFourSlots(6),
  7: makeFourSlots(7),
  8: makeFourSlots(8),
};
