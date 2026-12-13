import type { BonusId, LevelConfig, StarChallenge } from '../config/index.js';
import type { DetectedMotif } from '../motifs/index.js';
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
  readonly detectedMotifs?: readonly DetectedMotif[];
}

export interface StarSlotEarned {
  readonly win: boolean;
  readonly motif: boolean;
  readonly challenge: boolean;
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

const CHALLENGE_CHECKS: Readonly<
  Record<StarChallenge['kind'], (ctx: StarComputationContext, threshold: number) => boolean>
> = {
  noBonus: (ctx) => !ctx.bonusUsed || ctx.bonusUsed.length === 0,
  seconds: (ctx, threshold) => (ctx.playerSeconds ?? 0) <= threshold,
  margin: (ctx, threshold) => (ctx.margin ?? 0) >= threshold,
  moves: (ctx, threshold) => (ctx.movesUsed ?? 0) <= threshold,
};

function isChallengeMet(
  challenge: StarChallenge,
  ctx: StarComputationContext,
  starsRequireNoBonus: boolean | undefined,
): boolean {
  if (starsRequireNoBonus && ctx.bonusUsed && ctx.bonusUsed.length > 0) return false;
  return CHALLENGE_CHECKS[challenge.kind](ctx, challenge.value ?? 0);
}

export function computeStarSlots(
  result: GameEndResult,
  config: LevelConfig,
  context: StarComputationContext | number = 0,
): StarSlotEarned {
  if (!result.isVictory) {
    return { win: false, motif: false, challenge: false };
  }
  const ctx = typeof context === 'number' ? { movesUsed: context } : context;
  if (!config.starSlots) {
    const stars = computeStars(result, config, ctx);
    return { win: stars >= 1, motif: stars >= 2, challenge: stars >= 3 };
  }
  const motif = Boolean(
    ctx.detectedMotifs?.some((m) => m.motifId === config.starSlots?.motif && m.count > 0),
  );
  const challenge = isChallengeMet(
    config.starSlots.challenge,
    ctx,
    config.bonusPolicy?.starsRequireNoBonus,
  );
  return { win: true, motif, challenge };
}

export function mergeStarSlots(
  prev: StarSlotEarned | undefined,
  earned: StarSlotEarned,
): StarSlotEarned {
  return {
    win: Boolean(prev?.win || earned.win),
    motif: Boolean(prev?.motif || earned.motif),
    challenge: Boolean(prev?.challenge || earned.challenge),
  };
}

export function countEarnedStarSlots(slots: StarSlotEarned): number {
  return (slots.win ? 1 : 0) + (slots.motif ? 1 : 0) + (slots.challenge ? 1 : 0);
}
