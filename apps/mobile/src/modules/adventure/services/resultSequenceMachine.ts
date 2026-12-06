import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';
import {
  createDefeatStartState,
  createReducedStartState,
  createVictoryStartState,
  handleCelebrateEvents,
  handleContinue,
  handleOpenResultModal,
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

function handleStart(ctx: SequenceContext, reduced: boolean): SequenceState {
  if (reduced) return createReducedStartState(ctx);
  if (!ctx.isVictory) return createDefeatStartState(ctx);
  return createVictoryStartState(ctx);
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
    return {
      ...state,
      phase: ctx.toLevelNumber ? 'pawn' : 'done',
      isFlightActive: false,
      isPawnMoving: Boolean(ctx.toLevelNumber),
    };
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
  if (event.type === 'START') return handleStart(event.context, reduced);
  if (event.type === 'RESET') return INITIAL_SEQUENCE_STATE;
  if (event.type === 'SKIP') return handleSkip(state);
  if (event.type === 'OPEN_RESULT_MODAL') return handleOpenResultModal(state, reduced);
  if (event.type === 'CONTINUE_CLICKED' || event.type === 'NEXT_LEVEL_CLICKED') {
    return handleContinue(state, reduced);
  }
  return null;
}

function handlePhaseEvent(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (event.type === 'FINISH_ILLUMINATE' && state.phase === 'illuminate') {
    return { ...state, phase: 'review', isIlluminating: false };
  }
  if (state.phase === 'celebrate') return handleCelebrateEvents(state, event, ctx);
  if (state.phase === 'flight') return handleFlightEvents(state, event, ctx);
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
  return handlePhaseEvent(state, event, ctx);
}
