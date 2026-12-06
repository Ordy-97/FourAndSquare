import type {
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

function determineNextPhase(reduced: boolean, ctx: SequenceContext): SequencePhase {
  if (reduced) return ctx.toLevelNumber && ctx.chapterUnlocked ? 'objective' : 'done';
  return ctx.toLevelNumber ? 'pawn' : 'done';
}

export function handleContinue(state: SequenceState, reduced: boolean): SequenceState {
  const ctx = state.context;
  if (!ctx) return state;
  const targetContext = { ...ctx, autoOpenNext: true };
  const noGains = ctx.coinsGained === 0 && ctx.starsEarned === 0;

  if (reduced || !ctx.isVictory || noGains) {
    return {
      ...state,
      context: targetContext,
      phase: determineNextPhase(reduced, ctx),
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
      isFlightActive: false,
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

function skipFlight(state: SequenceState, ctx: SequenceContext): SequenceState {
  return {
    ...state,
    phase: ctx.toLevelNumber ? 'pawn' : 'done',
    topBarCoins: ctx.previousCoins + ctx.coinsGained,
    topBarStars: ctx.previousStars + ctx.starsEarned,
    isFlightActive: false,
    isPawnMoving: Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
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

export function handleSkip(state: SequenceState): SequenceState {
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
  if (state.phase === 'flight') return skipFlight(state, ctx);
  if (state.phase === 'pawn') {
    const canOpen = Boolean(ctx.toLevelNumber && ctx.autoOpenNext && ctx.chapterUnlocked);
    return { ...state, phase: canOpen ? 'objective' : 'done', isPawnMoving: false };
  }
  return state;
}

export function handleCelebrateEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (event.type === 'STEP_STAR') {
    return { ...state, displayedStars: Math.min(event.starIndex, ctx.starsEarned) };
  }
  if (event.type === 'PROGRESS_COUNTERS') {
    return { ...state, displayedXp: event.xp, displayedCoins: event.coins };
  }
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
