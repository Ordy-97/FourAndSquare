export const DAILY_EPOCH_UTC = '2026-12-28';
export const DAILY_POOL_SIZE = 182;
export const DAILY_TIER5_START_DAY = 113;
export const DAILY_TIER5_START_INDEX = DAILY_TIER5_START_DAY - 1;
export const DAILY_GREEDY_FAILED_MOVES = 99;

export const DAILY_FAMILY_IDS = [
  'classicTight',
  'wideVision',
  'maze',
  'anchor',
  'doubleStrike',
  'goldRush',
  'aimBig',
  'thaw',
  'sharedStones',
  'diagonal',
] as const;

export type DailyFamilyId = (typeof DAILY_FAMILY_IDS)[number];

export interface DailyDifficultyConfig {
  readonly gridSizes: readonly (6 | 7)[];
  readonly minOptimum: 4;
  readonly maxOptimum: 5;
  readonly marginMoves: 1;
  readonly maxOptimalSolutions: number;
  readonly minDecoys: number;
  readonly botTrials: number;
  readonly botSolveRateMin: number;
  readonly botSolveRateMax: number;
  readonly familyMedianMaxDeviation: number;
  readonly maxGapBetweenFamilyAppearances: number;
  readonly hintAfterFailedAttempts: number;
  readonly botNoiseAmplitude: number;
  readonly botSetupWeight: number;
  readonly botPotentialWeight: number;
  readonly botImmediateWeight: number;
}

export const DAILY_DIFFICULTY_CONFIG: DailyDifficultyConfig = {
  gridSizes: [6, 7],
  minOptimum: 4,
  maxOptimum: 5,
  marginMoves: 1,
  maxOptimalSolutions: 2,
  minDecoys: 2,
  botTrials: 200,
  botSolveRateMin: 0.1,
  botSolveRateMax: 0.25,
  familyMedianMaxDeviation: 0.1,
  maxGapBetweenFamilyAppearances: 10,
  hintAfterFailedAttempts: 4,
  botNoiseAmplitude: 3.4,
  botSetupWeight: 1.5,
  botPotentialWeight: 0.35,
  botImmediateWeight: 2.0,
};

export interface DailyFamilyTierConfig {
  readonly tier: 1 | 2 | 3 | 4 | 5;
  readonly startDay: number;
  readonly endDay: number;
  readonly availableFamilies: readonly DailyFamilyId[];
  readonly combinedPerWeek: number;
}

const TIER1_FAMILIES: readonly DailyFamilyId[] = [
  'classicTight',
  'wideVision',
  'maze',
  'anchor',
  'doubleStrike',
];
const TIER2_FAMILIES: readonly DailyFamilyId[] = [...TIER1_FAMILIES, 'goldRush', 'aimBig'];
const TIER3_FAMILIES: readonly DailyFamilyId[] = [...TIER2_FAMILIES, 'thaw'];
const TIER4_FAMILIES: readonly DailyFamilyId[] = [...TIER3_FAMILIES, 'sharedStones', 'diagonal'];

export const DAILY_FAMILY_TIERS: readonly DailyFamilyTierConfig[] = [
  { tier: 1, startDay: 1, endDay: 28, availableFamilies: TIER1_FAMILIES, combinedPerWeek: 0 },
  { tier: 2, startDay: 29, endDay: 56, availableFamilies: TIER2_FAMILIES, combinedPerWeek: 0 },
  { tier: 3, startDay: 57, endDay: 84, availableFamilies: TIER3_FAMILIES, combinedPerWeek: 0 },
  { tier: 4, startDay: 85, endDay: 112, availableFamilies: TIER4_FAMILIES, combinedPerWeek: 0 },
  { tier: 5, startDay: 113, endDay: 182, availableFamilies: TIER4_FAMILIES, combinedPerWeek: 1 },
];

export const DAILY_COMBINABLE_PAIRS: readonly (readonly [DailyFamilyId, DailyFamilyId])[] = [
  ['maze', 'goldRush'],
  ['maze', 'thaw'],
  ['maze', 'wideVision'],
  ['maze', 'diagonal'],
  ['sharedStones', 'goldRush'],
  ['sharedStones', 'thaw'],
  ['sharedStones', 'aimBig'],
  ['sharedStones', 'diagonal'],
  ['goldRush', 'aimBig'],
  ['thaw', 'goldRush'],
];
