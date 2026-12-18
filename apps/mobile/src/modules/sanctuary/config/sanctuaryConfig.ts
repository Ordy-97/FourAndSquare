export const SANCTUARY_STORAGE_KEY = 'fourandsquare:sanctuary:v1' as const;
export const SANCTUARY_SCHEMA_VERSION = 1 as const;
export const SANCTUARY_CATCHUP_KEY = 'sanctuaryCatchup_v1' as const;

export const SANCTUARY_ZONE_HEIGHT = 280;
export const SANCTUARY_CARD_ART_WIDTH = 250;
export const SANCTUARY_PAGE_ART_WIDTH = 280;
export const SANCTUARY_TIER_COUNT = 4;
export const SANCTUARY_SHORT_CONSTRUCT_THRESHOLD = 2;

export const SHORT_CHAPTER_TIER_COSTS = [2, 3, 4, 5] as const;
export const LONG_CHAPTER_TIER_COSTS = [3, 5, 6, 8] as const;
export const SHORT_CHAPTER_LEVEL_COUNT = 6;

export const BUILD_PARTICLE_COUNT = 12;

export const SANCTUARY_BUILD_TIMINGS = {
  scrollMs: 900,
  maxScrollMs: 1200,
  longDistanceScreens: 3,
  stonesFlyMs: 600,
  tierRiseMs: 750,
  multiTierGapMs: 300,
  burstsMs: 1000,
  sheetAutoCloseMs: 4000,
  shortTotalMs: 1200,
  shortSkipBubbleMs: 3400,
} as const;

export const SANCTUARY_BUILD_EASING = {
  scroll: 'cubic-bezier(.65, 0, .35, 1)',
  flyX: 'cubic-bezier(.5, 0, .3, 1)',
  flyY: 'cubic-bezier(.3, -0.5, .6, 1)',
  rise: 'cubic-bezier(.2, 1.5, .4, 1)',
  burst: 'cubic-bezier(.1, .7, .3, 1)',
  sheet: 'cubic-bezier(.2, 1.15, .4, 1)',
} as const;
