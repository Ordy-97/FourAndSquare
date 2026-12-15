import type { LevelConfig } from '@fourandsquare/game-core';
import type { AdventureLevel, Chapter } from '../model/types.js';

// TODO(spec): Exact Adventure level numbers replaced by rectangular grids (Ch 3, 6) & squareSizes (Ch 8) pending level design confirmation.
export const TODO_SPEC_LOT5_REPLACED_LEVELS = [14, 20, 44, 51, 63, 67] as const;

export const LOT5_LEVEL_CONFIG_OVERRIDES: Readonly<Record<string, Partial<LevelConfig>>> = {
  // Chapter 3: 7x4 corridors
  'level-14': {
    nbRow: 7,
    nbCol: 4,
    totalPoint: 4,
    stars: { metric: 'moves', two: 16, three: 12 },
    starSlots: { motif: 'chain', challenge: { kind: 'moves', value: 12 } },
  },
  'level-20': {
    nbRow: 7,
    nbCol: 4,
    totalPoint: 3,
    coups: 13,
    stars: { metric: 'moves', two: 12, three: 9 },
    starSlots: { motif: 'fork', challenge: { kind: 'moves', value: 9 } },
  },
  // Chapter 6: tall 9x6 with rising tide from bottom
  'level-44': { nbRow: 9, nbCol: 6 },
  'level-51': { nbRow: 9, nbCol: 6 },
  // Chapter 8: 2x2+ only, then variable points per square size
  'level-63': {
    squareSizes: { min: 2 },
    totalPoint: 4,
    stars: { metric: 'moves', two: 18, three: 14 },
    starSlots: { motif: 'fork', challenge: { kind: 'moves', value: 14 } },
  },
  'level-67': {
    squareSizes: { min: 1, points: { 1: 1, 2: 2, 3: 4 } },
    totalPoint: 8,
  },
};

export function applyLot5OverridesToChapter(chapter: Chapter, enabled: boolean): Chapter {
  if (!enabled) return chapter;
  const levels: AdventureLevel[] = chapter.levels.map((lvl) => {
    const patch = LOT5_LEVEL_CONFIG_OVERRIDES[lvl.id];
    if (!patch) return lvl;
    return { ...lvl, config: { ...lvl.config, ...patch } };
  });
  return { ...chapter, levels };
}
