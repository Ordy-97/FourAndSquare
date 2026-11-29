export interface LevelRewardContext {
  readonly pacing?: string;
}

export interface RewardsTable {
  readonly victoryCoins: Readonly<Record<'1' | '2' | '3', number>>;
  readonly pacingMultipliers: Readonly<Record<string, number>>;
  readonly replayRatio: number;
}

export const BASE_REWARDS_TABLE: RewardsTable = Object.freeze({
  victoryCoins: Object.freeze({
    '1': 20,
    '2': 30,
    '3': 45,
  }),
  pacingMultipliers: Object.freeze({
    peak: 1.5,
    boss: 2.0,
  }),
  replayRatio: 0.25,
});

export function computeLevelReward(
  level: LevelRewardContext,
  stars: number,
  isFirstClear: boolean,
  table: RewardsTable = BASE_REWARDS_TABLE,
): number {
  if (stars <= 0) return 0;
  const starKey = String(Math.min(3, Math.max(1, stars))) as '1' | '2' | '3';
  const baseCoins = table.victoryCoins[starKey];
  const pacingMultiplier = level.pacing ? table.pacingMultipliers[level.pacing] : undefined;
  const multiplier = pacingMultiplier !== undefined ? pacingMultiplier : 1.0;
  const rawReward = baseCoins * multiplier;
  return isFirstClear ? Math.round(rawReward) : Math.floor(rawReward * table.replayRatio);
}
