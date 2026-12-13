import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';
import {
  createDefeatStartState,
  createReducedStartState,
  createVictoryStartState,
  determinePostBuildPhase,
  enterBuildPhase,
  finishIlluminate,
  handleCelebrateEvents,
  handleContinue,
  handleSkip,
} from './sequenceTransitions.js';

export const INITIAL_SEQUENCE_STATE: SequenceState = {
  phase: 'idle',
  context: null,
  displayedStars: 0,
  displayedXp: 0,
  displayedCoins: 0,
  displayedWinStreak: 0,
  topBarCoins: 0,
  topBarStars: 0,
  isIlluminating: false,
  isFlightActive: false,
  isPawnMoving: false,
};

function createStandaloneBuildState(
  event: Extract<SequenceEvent, { type: 'START_BUILD' }>,
): SequenceState {
  const ctx: SequenceContext = {
    sequenceId: `build_${event.build.chapterId}_${event.build.toTier}_${Date.now()}`,
    isVictory: true,
    starsEarned: 0,
    xpGained: 0,
    coinsGained: 0,
    previousCoins: 0,
    previousStars: 0,
    previousWinStreak: 0,
    nextWinStreak: 0,
    fromLevelNumber: 0,
    toLevelNumber: null,
    chapterUnlocked: true,
    autoOpenNext: false,
    advancePawn: false,
    build: event.build,
  };
  return enterBuildPhase(INITIAL_SEQUENCE_STATE, ctx, event.build);
}

function handleFlightEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (event.type === 'TOKENS_LANDED') {
    return {
      ...state,
      topBarCoins: ctx.previousCoins + ctx.coinsGained,
      topBarStars: ctx.previousStars + ctx.starsEarned,
    };
  }
  if (event.type === 'FINISH_FLIGHT') {
    const build = event.build ?? ctx.build;
    if (build) return enterBuildPhase(state, ctx, build);
    return {
      ...state,
      phase: ctx.toLevelNumber ? 'pawn' : 'done',
      isFlightActive: false,
      isPawnMoving: Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
    };
  }
  return state;
}

function handleBuildEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
  reduced: boolean,
): SequenceState {
  if (event.type === 'BUILD_SHEET_CLOSED') {
    return {
      ...state,
      phase: determinePostBuildPhase(reduced, ctx),
      isPawnMoving: !reduced && Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
    };
  }
  if (event.type === 'OPEN_SANCTUARY') {
    return { ...state, phase: 'done', isPawnMoving: false };
  }
  return state;
}

function handlePawnAndObjectiveEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (event.type === 'FINISH_PAWN' && state.phase === 'pawn') {
    const canOpen = Boolean(ctx.toLevelNumber && ctx.autoOpenNext && ctx.chapterUnlocked);
    return { ...state, phase: canOpen ? 'objective' : 'done', isPawnMoving: false };
  }
  if (event.type === 'OBJECTIVE_OPENED' && state.phase === 'objective') {
    return { ...state, phase: 'done' };
  }
  return state;
}

function handleLifecycleEvent(
  state: SequenceState,
  event: SequenceEvent,
  reduced: boolean,
): SequenceState | null {
  if (event.type === 'START')
    return reduced
      ? createReducedStartState(event.context)
      : !event.context.isVictory
        ? createDefeatStartState(event.context)
        : createVictoryStartState(event.context);
  if (event.type === 'START_BUILD') return createStandaloneBuildState(event);
  if (event.type === 'RESET') return INITIAL_SEQUENCE_STATE;
  if (event.type === 'SKIP') return handleSkip(state, reduced);
  if (event.type === 'CONTINUE_CLICKED' || event.type === 'NEXT_LEVEL_CLICKED')
    return handleContinue(state, reduced, event.build);
  return null;
}

export function transitionSequence(
  state: SequenceState,
  event: SequenceEvent,
  options?: { readonly prefersReducedMotion?: boolean },
): SequenceState {
  const reduced = Boolean(options?.prefersReducedMotion);
  const lifecycle = handleLifecycleEvent(state, event, reduced);
  if (lifecycle) return lifecycle;
  const ctx = state.context;
  if (!ctx) return state;
  if (event.type === 'FINISH_ILLUMINATE') return finishIlluminate(state);
  if (state.phase === 'celebrate') return handleCelebrateEvents(state, event, ctx);
  if (state.phase === 'flight') return handleFlightEvents(state, event, ctx);
  if (state.phase === 'build') return handleBuildEvents(state, event, ctx, reduced);
  return handlePawnAndObjectiveEvents(state, event, ctx);
}
