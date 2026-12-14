import type {
  SequenceBuildPayload,
  SequenceContext,
  SequenceState,
} from '../model/sequenceTypes.js';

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
    isPawnMoving: false,
  };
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

function skipFlightPhase(state: SequenceState, ctx: SequenceContext): SequenceState {
  const landed = {
    ...state,
    topBarCoins: ctx.previousCoins + ctx.coinsGained,
    topBarStars: ctx.previousStars + ctx.starsEarned,
  };
  if (ctx.build) return enterBuildPhase(landed, ctx, ctx.build);
  return {
    ...landed,
    phase: ctx.toLevelNumber ? 'pawn' : 'done',
    isFlightActive: false,
    isPawnMoving: Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
  };
}

function skipBuildOrPawnPhase(
  state: SequenceState,
  ctx: SequenceContext,
  reduced: boolean,
): SequenceState {
  if (state.phase === 'build') {
    const nextCtx = { ...ctx, buildSkipped: true };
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
  if (state.phase === 'flight') return skipFlightPhase(state, ctx);
  if (state.phase === 'build' || state.phase === 'pawn')
    return skipBuildOrPawnPhase(state, ctx, reduced);
  return state;
}
