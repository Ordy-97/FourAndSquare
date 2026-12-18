import {
  countEarnedStarSlots,
  mergeStarSlots,
  type StarSlotEarned,
} from '@fourandsquare/game-core';
import type { LevelRecord } from '../model/index.js';

export type VictoryOutcomeInput =
  number | { readonly starsEarned: number; readonly earnedSlots?: StarSlotEarned };

export function calculateLevelStars(currentStars: number | undefined, earnedStars: number): number {
  const boundedEarned = Math.max(0, Math.min(3, earnedStars));
  return Math.max(currentStars ?? 0, boundedEarned);
}

export function calculateTotalStars(completedLevels: Record<string, LevelRecord>): number {
  let total = 0;
  for (const record of Object.values(completedLevels)) {
    total += record.stars;
  }
  return total;
}

function mergeRecordWithSlots(
  prevRecord: LevelRecord | undefined,
  earnedSlots: StarSlotEarned,
): LevelRecord {
  const prevStars = prevRecord?.stars ?? 0;
  const baseSlots: StarSlotEarned = prevRecord?.slots ?? {
    win: prevStars >= 1,
    motif: prevStars >= 2,
    challenge: prevStars >= 3,
  };
  const merged = mergeStarSlots(baseSlots, earnedSlots);
  return {
    stars: Math.max(prevStars, countEarnedStarSlots(merged)),
    slots: merged,
  };
}

export function resolveNextLevelRecord(
  prevRecord: LevelRecord | undefined,
  outcome: VictoryOutcomeInput,
): LevelRecord {
  if (typeof outcome === 'object' && outcome.earnedSlots) {
    return mergeRecordWithSlots(prevRecord, outcome.earnedSlots);
  }
  const earned = typeof outcome === 'number' ? outcome : outcome.starsEarned;
  const nextStars = calculateLevelStars(prevRecord?.stars, earned);
  return prevRecord?.slots ? { stars: nextStars, slots: prevRecord.slots } : { stars: nextStars };
}
