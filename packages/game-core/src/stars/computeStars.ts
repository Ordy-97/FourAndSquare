import type { BonusId, LevelConfig } from '../config/index.js';
import {
  STAR_RATING_ONE,
  STAR_RATING_THREE,
  STAR_RATING_TWO,
  STAR_RATING_ZERO,
} from '../config/index.js';
import type { GameEndResult } from '../endgame/index.js';

export interface StarComputationContext {
  readonly movesUsed?: number;
  readonly playerSeconds?: number;
  readonly margin?: number;
  readonly bonusUsed?: readonly (string | BonusId)[];
}

function computeThresholdStars(
  val: number,
  two: number,
  three: number,
  isDescending: boolean,
): number {
  if (isDescending) {
    if (val <= three) return STAR_RATING_THREE;
    if (val <= two) return STAR_RATING_TWO;
    return STAR_RATING_ONE;
  }
  if (val >= three) return STAR_RATING_THREE;
  if (val >= two) return STAR_RATING_TWO;
  return STAR_RATING_ONE;
}

function extractMetricValue(
  metric: 'moves' | 'seconds' | 'margin',
  ctx: StarComputationContext,
): number {
  if (metric === 'seconds') return ctx.playerSeconds ?? 0;
  if (metric === 'margin') return ctx.margin ?? 0;
  return ctx.movesUsed ?? 0;
}

export function computeStars(
  result: GameEndResult,
  config: LevelConfig,
  context: StarComputationContext | number = 0,
): number {
  if (!result.isVictory) return STAR_RATING_ZERO;
  if (!config.stars) return STAR_RATING_ONE;

  const { metric, two, three } = config.stars;
  const ctx = typeof context === 'number' ? { movesUsed: context } : context;
  const val = extractMetricValue(metric, ctx);
  const rawStars = computeThresholdStars(val, two, three, metric !== 'margin');

  if (config.bonusPolicy?.starsRequireNoBonus && ctx.bonusUsed && ctx.bonusUsed.length > 0) {
    return Math.min(rawStars, STAR_RATING_TWO);
  }
  return rawStars;
}
