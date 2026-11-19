import type { AdventureLevel, Chapter, LevelNodePosition } from '../model/types.js';

export interface DecorSlotConfig {
  readonly fileKey: string;
  readonly id: string;
  readonly targetIndex: number;
  readonly isRight: boolean;
  readonly yOffsetDelta: number;
  readonly associatedLevelIndex?: number;
  readonly isAlwaysUnlocked?: boolean;
}

export const CHAPTER_DECOR_SLOTS: Record<number, readonly DecorSlotConfig[]> = {
  1: [
    {
      fileKey: 'chapter-1',
      id: '1',
      targetIndex: 1,
      isRight: false,
      yOffsetDelta: -8,
      isAlwaysUnlocked: true,
    },
    {
      fileKey: 'chapter-1-bis',
      id: '1-bis',
      targetIndex: 3.5,
      isRight: true,
      yOffsetDelta: 0,
      isAlwaysUnlocked: true,
    },
  ],
  2: [
    {
      fileKey: 'chapter-2',
      id: '2',
      targetIndex: 1,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 1,
    },
    {
      fileKey: 'chapter-2-bis',
      id: '2-bis',
      targetIndex: 3.5,
      isRight: true,
      yOffsetDelta: 0,
      associatedLevelIndex: 3,
    },
  ],
  3: [
    {
      fileKey: 'chapter-3',
      id: '3',
      targetIndex: 1,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 1,
    },
    {
      fileKey: 'chapter-31-bis',
      id: '31-bis',
      targetIndex: 3.5,
      isRight: true,
      yOffsetDelta: 0,
      associatedLevelIndex: 3,
    },
    {
      fileKey: 'chapter-32-bis',
      id: '32-bis',
      targetIndex: 6,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 6,
    },
    {
      fileKey: 'chapter-33-bis',
      id: '33-bis',
      targetIndex: 8.5,
      isRight: true,
      yOffsetDelta: 0,
      associatedLevelIndex: 8,
    },
  ],
  4: [
    {
      fileKey: 'chapter-4',
      id: '4',
      targetIndex: 2,
      isRight: false,
      yOffsetDelta: -8,
      associatedLevelIndex: 2,
    },
    {
      fileKey: 'chapter-4-bis',
      id: '4-bis',
      targetIndex: 6,
      isRight: true,
      yOffsetDelta: 0,
      associatedLevelIndex: 6,
    },
  ],
};

export function computeSlotTop(
  positions: readonly LevelNodePosition[],
  targetIndex: number,
  delta: number,
): number {
  if (positions.length === 0) return 0;
  if (Number.isInteger(targetIndex)) {
    const pos = positions[targetIndex] ?? positions[positions.length - 1];
    return Math.max(0, (pos?.yOffsetPx ?? 0) + delta);
  }
  const floorIdx = Math.floor(targetIndex);
  const ceilIdx = Math.ceil(targetIndex);
  const p1 = positions[floorIdx]?.yOffsetPx ?? 0;
  const p2 = positions[ceilIdx]?.yOffsetPx ?? p1;
  return Math.max(0, Math.round((p1 + p2) / 2) + delta);
}

export function isSlotUnlocked(
  slot: DecorSlotConfig,
  chapter: Chapter,
  isLevelUnlocked?: (level: AdventureLevel) => boolean,
): boolean {
  if (slot.isAlwaysUnlocked || chapter.number === 1) return true;
  if (slot.associatedLevelIndex === undefined || !isLevelUnlocked) return true;
  const targetLevel = chapter.levels[slot.associatedLevelIndex];
  if (!targetLevel) return true;
  return isLevelUnlocked(targetLevel);
}
