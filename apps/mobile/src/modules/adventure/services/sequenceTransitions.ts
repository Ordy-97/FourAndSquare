import type {
  SequenceBuildPayload,
  SequenceContext,
  SequenceEvent,
  SequencePhase,
  SequenceState,
} from '../model/sequenceTypes.js';

export function createReducedStartState(ctx: SequenceContext): SequenceState {
  const victory = ctx.isVictory;
  return {
    phase: 'ready',
    context: ctx,
    displayedStars: victory ? ctx.starsEarned : 0,
    displayedXp: victory ? ctx.xpGained : 0,
    displayedCoins: victory ? ctx.coinsGained : 0,
    displayedWinStreak: victory ? ctx.nextWinStreak : 0,
    topBarCoins: ctx.previousCoins,
    topBarStars: ctx.previousStars,
    isIlluminating: false,
    isFlightActive: false,
    isPawnMoving: false,
  };
}

function createInitialState(ctx: SequenceContext, winStreak: number): SequenceState {
  return {
    phase: 'illuminate',
    context: ctx,
    displayedStars: 0,
    displayedXp: 0,
    displayedCoins: 0,
    displayedWinStreak: winStreak,
    topBarCoins: ctx.previousCoins,
    topBarStars: ctx.previousStars,
    isIlluminating: true,
    isFlightActive: false,
    isPawnMoving: false,
  };
}

export function createDefeatStartState(ctx: SequenceContext): SequenceState {
  return createInitialState(ctx, 0);
}

export function createVictoryStartState(ctx: SequenceContext): SequenceState {
  return createInitialState(ctx, ctx.previousWinStreak);
}

export function determinePostBuildPhase(reduced: boolean, ctx: SequenceContext): SequencePhase {
  if (reduced) return ctx.toLevelNumber && ctx.chapterUnlocked ? 'objective' : 'done';
  return ctx.toLevelNumber ? 'pawn' : 'done';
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

export function handleContinue(
  state: SequenceState,
  reduced: boolean,
  build?: SequenceBuildPayload,
): SequenceState {
  const ctx = state.context;
  if (!ctx) return state;
  const resolvedBuild = build ?? ctx.build;
  const targetContext: SequenceContext = { ...ctx, autoOpenNext: true, build: resolvedBuild };
  const noGains = ctx.coinsGained === 0 && ctx.starsEarned === 0;

  if (reduced || !ctx.isVictory || noGains) {
    const topState = {
      ...state,
      context: targetContext,
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
      isFlightActive: false,
    };
    if (resolvedBuild) return enterBuildPhase(topState, targetContext, resolvedBuild);
    return {
      ...topState,
      phase: determinePostBuildPhase(reduced, targetContext),
      isPawnMoving: !reduced && Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
    };
  }
  return {
    ...state,
    context: targetContext,
    phase: 'flight',
    displayedStars: ctx.starsEarned,
    displayedXp: ctx.xpGained,
    displayedCoins: ctx.coinsGained,
    displayedWinStreak: ctx.nextWinStreak,
    isFlightActive: true,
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
    return {
      ...state,
      phase: determinePostBuildPhase(reduced, ctx),
      isPawnMoving: !reduced && Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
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

export function handleCelebrateEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (event.type === 'STEP_STAR')
    return { ...state, displayedStars: Math.min(event.starIndex, ctx.starsEarned) };
  if (event.type === 'PROGRESS_COUNTERS')
    return { ...state, displayedXp: event.xp, displayedCoins: event.coins };
  if (event.type === 'FINISH_CELEBRATE') {
    return {
      ...state,
      phase: 'ready',
      displayedStars: ctx.starsEarned,
      displayedXp: ctx.xpGained,
      displayedCoins: ctx.coinsGained,
      displayedWinStreak: ctx.isVictory ? ctx.nextWinStreak : 0,
    };
  }
  return state;
}
