import type {
  SequenceBuildPayload,
  SequenceContext,
  SequenceState,
  StoneFillPayload,
} from '../model/sequenceTypes.js';

export interface PostMotifPayload {
  readonly build?: SequenceBuildPayload;
  readonly stoneFill?: StoneFillPayload;
  readonly reserveStones?: number;
}

export function determinePostBuildPhase(reduced: boolean, ctx: SequenceContext) {
  if (reduced)
    return ctx.toLevelNumber && ctx.chapterUnlocked ? ('objective' as const) : ('done' as const);
  return ctx.toLevelNumber ? ('pawn' as const) : ('done' as const);
}

export function enterBuildPhase(
  state: SequenceState,
  ctx: SequenceContext,
  build: SequenceBuildPayload,
): SequenceState {
  return {
    ...state,
    context: { ...ctx, build },
    phase: 'build',
    isFlightActive: false,
    isMotifAbsorbing: false,
    isPawnMoving: false,
  };
}

function buildStoneFillOrPawnState(state: SequenceState, nextCtx: SequenceContext): SequenceState {
  if (nextCtx.stoneFill) {
    return {
      ...state,
      context: nextCtx,
      phase: 'stoneFill',
      isFlightActive: false,
      isMotifAbsorbing: false,
      isPawnMoving: false,
    };
  }
  return {
    ...state,
    context: nextCtx,
    phase: nextCtx.toLevelNumber ? 'pawn' : 'done',
    isFlightActive: false,
    isMotifAbsorbing: false,
    isPawnMoving: Boolean(nextCtx.toLevelNumber) && nextCtx.advancePawn !== false,
  };
}

export function enterPostMotifPhase(
  state: SequenceState,
  ctx: SequenceContext,
  payload?: PostMotifPayload,
): SequenceState {
  const build = payload?.build ?? ctx.build;
  const nextCtx: SequenceContext = {
    ...ctx,
    build,
    stoneFill: payload?.stoneFill ?? ctx.stoneFill,
    reserveStones: payload?.reserveStones ?? ctx.reserveStones,
  };
  return build ? enterBuildPhase(state, nextCtx, build) : buildStoneFillOrPawnState(state, nextCtx);
}

export function finishIlluminate(state: SequenceState): SequenceState {
  const ctx = state.context;
  if (!ctx || state.phase !== 'illuminate') return state;
  if (!ctx.isVictory) {
    return {
      ...state,
      phase: 'ready',
      isIlluminating: false,
      displayedStars: 0,
      displayedXp: 0,
      displayedCoins: 0,
      displayedWinStreak: 0,
    };
  }
  return { ...state, phase: 'celebrate', isIlluminating: false };
}

function skipBuildOrPawnPhase(
  state: SequenceState,
  ctx: SequenceContext,
  reduced: boolean,
): SequenceState {
  if (state.phase === 'build' || state.phase === 'stoneFill') {
    const nextCtx = state.phase === 'build' ? { ...ctx, buildSkipped: true } : ctx;
    return {
      ...state,
      context: nextCtx,
      phase: determinePostBuildPhase(reduced, nextCtx),
      isPawnMoving: !reduced && Boolean(nextCtx.toLevelNumber) && nextCtx.advancePawn !== false,
    };
  }
  const canOpen = Boolean(ctx.toLevelNumber && ctx.autoOpenNext && ctx.chapterUnlocked);
  return { ...state, phase: canOpen ? 'objective' : 'done', isPawnMoving: false };
}

export function handleSkip(state: SequenceState, reduced = false): SequenceState {
  const ctx = state.context;
  if (!ctx) return state;
  if (state.phase === 'illuminate') return finishIlluminate(state);
  if (state.phase === 'celebrate') {
    return {
      ...state,
      phase: 'ready',
      displayedStars: ctx.starsEarned,
      displayedXp: ctx.xpGained,
      displayedCoins: ctx.coinsGained,
      displayedWinStreak: ctx.nextWinStreak,
    };
  }
  if (state.phase === 'flight') {
    const landed = {
      ...state,
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
    };
    return enterPostMotifPhase(landed, ctx);
  }
  if (state.phase === 'motif') return enterPostMotifPhase(state, ctx);
  if (state.phase === 'build' || state.phase === 'stoneFill' || state.phase === 'pawn') {
    return skipBuildOrPawnPhase(state, ctx, reduced);
  }
  return state;
}
