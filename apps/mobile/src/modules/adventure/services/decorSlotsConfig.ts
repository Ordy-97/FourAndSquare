import type { AdventureLevel, Chapter, LevelNodePosition } from '../model/types.js';
import type { DecorSlotConfig } from './decorSlotsData.js';
import { CHAPTER_DECOR_SLOTS } from './decorSlotsData.js';

export type { DecorSlotConfig };
export { CHAPTER_DECOR_SLOTS };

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
