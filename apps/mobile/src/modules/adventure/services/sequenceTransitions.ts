import type {
  SequenceBuildPayload,
  SequenceContext,
  SequenceEvent,
  SequenceState,
} from '../model/sequenceTypes.js';
import {
  determinePostBuildPhase,
  enterBuildPhase,
  finishIlluminate,
  handleSkip,
} from './sequenceSkipTransitions.js';

export { determinePostBuildPhase, enterBuildPhase, finishIlluminate, handleSkip };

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
