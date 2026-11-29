import type { BonusId } from '@fourandsquare/game-core';

export const PITY_FAILURES_THRESHOLD = 3;

export interface PityLevelContext {
  readonly levelId?: string;
  readonly archetype?: string;
  readonly type?: string;
  readonly moves?: number;
  readonly timerSeconds?: number;
  readonly chronoTurnSeconds?: number;
  readonly aiStyle?: string;
  readonly intent?: string;
  readonly objective?: string;
  readonly isPuzzle?: boolean;
  readonly noConcede?: boolean;
}

const STRING_BONUS_MAP: Record<string, BonusId> = {
  puzzle: 'hint',
  noconcede: 'hint',
  moves: 'undo',
  movesceiling: 'undo',
  undo: 'undo',
  chrono: 'hourglass',
  timer: 'hourglass',
  hourglass: 'hourglass',
  chronoturn: 'hourglass',
  fat: 'replay',
  race: 'replay',
  course: 'replay',
  racer: 'replay',
  fork: 'lock',
  fourchette: 'lock',
  blocker: 'lock',
  lock: 'lock',
};

function isHintContext(ctx: PityLevelContext): boolean {
  return Boolean(
    ctx.isPuzzle || ctx.archetype === 'puzzle' || ctx.noConcede || ctx.type === 'noConcede',
  );
}

function isHourglassContext(ctx: PityLevelContext): boolean {
  return Boolean(ctx.timerSeconds || ctx.chronoTurnSeconds || ctx.type === 'chrono');
}

function isReplayContext(ctx: PityLevelContext): boolean {
  return Boolean(ctx.archetype === 'fat' || ctx.aiStyle === 'racer' || ctx.type === 'race');
}

function isLockContext(ctx: PityLevelContext): boolean {
  return Boolean(ctx.intent === 'fork' || ctx.aiStyle === 'blocker' || ctx.type === 'fork');
}

function resolveBonusFromContext(ctx: PityLevelContext): BonusId {
  if (isHintContext(ctx)) return 'hint';
  if (isHourglassContext(ctx)) return 'hourglass';
  if (isReplayContext(ctx)) return 'replay';
  if (isLockContext(ctx)) return 'lock';
  if (ctx.moves !== undefined && ctx.moves > 0) return 'undo';
  return 'hint';
}

function resolveBonusFromString(type: string): BonusId {
  return STRING_BONUS_MAP[type.toLowerCase()] ?? 'hint';
}

export function pityBonusOffer(
  levelType: string | PityLevelContext,
  consecutiveFailures = PITY_FAILURES_THRESHOLD,
): BonusId | null {
  if (consecutiveFailures < PITY_FAILURES_THRESHOLD) {
    return null;
  }
  return typeof levelType === 'string'
    ? resolveBonusFromString(levelType)
    : resolveBonusFromContext(levelType);
}
