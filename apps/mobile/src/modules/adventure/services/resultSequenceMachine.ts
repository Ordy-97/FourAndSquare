import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';
import {
  handleBuildEvents,
  handleFlightEvents,
  handleMotifOrStoneFillEvents,
  handlePawnAndObjectiveEvents,
} from './sequencePhaseHandlers.js';
import {
  createDefeatStartState,
  createReducedStartState,
  createVictoryStartState,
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

function handlePhaseEvent(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
  reduced: boolean,
): SequenceState {
  if (event.type === 'FINISH_ILLUMINATE') return finishIlluminate(state);
  if (event.type === 'ADD_DOUBLED_COINS' && state.phase === 'ready' && event.coinsAdded > 0) {
    return {
      ...state,
      context: { ...ctx, coinsGained: ctx.coinsGained + event.coinsAdded },
      displayedCoins: state.displayedCoins + event.coinsAdded,
    };
  }
  if (state.phase === 'celebrate') return handleCelebrateEvents(state, event, ctx);
  if (state.phase === 'flight') return handleFlightEvents(state, event, ctx);
  if (state.phase === 'motif' || state.phase === 'stoneFill') {
    return handleMotifOrStoneFillEvents(state, event, ctx);
  }
  if (state.phase === 'build') return handleBuildEvents(state, event, ctx, reduced);
  return handlePawnAndObjectiveEvents(state, event, ctx);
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
  return handlePhaseEvent(state, event, ctx, reduced);
}
