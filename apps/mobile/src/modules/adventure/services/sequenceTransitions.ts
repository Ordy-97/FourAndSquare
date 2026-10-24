import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';

export function createReducedStartState(ctx: SequenceContext): SequenceState {
  return {
    phase: 'ready',
    context: ctx,
    displayedStars: ctx.isVictory ? ctx.starsEarned : 0,
    displayedXp: ctx.isVictory ? ctx.xpGained : 0,
    displayedCoins: ctx.isVictory ? ctx.coinsGained : 0,
    displayedWinStreak: ctx.isVictory ? ctx.nextWinStreak : 0,
    topBarCoins: ctx.isVictory ? ctx.previousCoins + ctx.coinsGained : ctx.previousCoins,
    topBarStars: ctx.isVictory ? ctx.previousStars + ctx.starsEarned : ctx.previousStars,
    isIlluminating: false,
    isFlightActive: false,
    isPawnMoving: false,
  };
}

export function createDefeatStartState(ctx: SequenceContext): SequenceState {
  return {
    phase: 'illuminate',
    context: ctx,
    displayedStars: 0,
    displayedXp: 0,
    displayedCoins: 0,
    displayedWinStreak: 0,
    topBarCoins: ctx.previousCoins,
    topBarStars: ctx.previousStars,
    isIlluminating: true,
    isFlightActive: false,
    isPawnMoving: false,
  };
}

export function createVictoryStartState(ctx: SequenceContext): SequenceState {
  return {
    phase: 'illuminate',
    context: ctx,
    displayedStars: 0,
    displayedXp: 0,
    displayedCoins: 0,
    displayedWinStreak: ctx.previousWinStreak,
    topBarCoins: ctx.previousCoins,
    topBarStars: ctx.previousStars,
    isIlluminating: true,
    isFlightActive: false,
    isPawnMoving: false,
  };
}

export function handleContinue(state: SequenceState, reduced: boolean): SequenceState {
  const ctx = state.context;
  if (!ctx) return state;
  const noGains = ctx.coinsGained === 0 && ctx.starsEarned === 0;
  if (reduced || !ctx.isVictory || noGains) {
    const nextPhase = ctx.toLevelNumber ? 'pawn' : 'done';
    return {
      ...state,
      phase: reduced ? 'done' : nextPhase,
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
      isFlightActive: false,
      isPawnMoving: !reduced && Boolean(ctx.toLevelNumber),
    };
  }
  return {
    ...state,
    phase: 'flight',
    displayedStars: ctx.starsEarned,
    displayedXp: ctx.xpGained,
    displayedCoins: ctx.coinsGained,
    displayedWinStreak: ctx.nextWinStreak,
    isFlightActive: true,
  };
}

export function handleSkip(state: SequenceState): SequenceState {
  const ctx = state.context;
  if (!ctx) return state;
  if (state.phase === 'illuminate') {
    return { ...state, phase: ctx.isVictory ? 'celebrate' : 'ready', isIlluminating: false };
  }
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
    return {
      ...state,
      phase: ctx.toLevelNumber ? 'pawn' : 'done',
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
      isFlightActive: false,
      isPawnMoving: Boolean(ctx.toLevelNumber),
    };
  }
  if (state.phase === 'pawn') return { ...state, phase: 'done', isPawnMoving: false };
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
