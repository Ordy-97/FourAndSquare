import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';
import { determinePostBuildPhase, enterPostMotifPhase } from './sequenceTransitions.js';

export function handleFlightEvents(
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
  if (event.type !== 'FINISH_FLIGHT') return state;
  const merged: SequenceContext = {
    ...ctx,
    build: event.build ?? ctx.build,
    stoneFill: event.stoneFill ?? ctx.stoneFill,
    reserveStones: event.reserveStones ?? ctx.reserveStones,
  };
  if (!event.skipMotif && merged.earnedMotifId && !merged.skipSequenceMotifFlight) {
    return {
      ...state,
      context: merged,
      phase: 'motif',
      isFlightActive: false,
      isMotifAbsorbing: false,
    };
  }
  return enterPostMotifPhase(state, merged, event);
}

export function handleMotifOrStoneFillEvents(
  state: SequenceState,
  event: SequenceEvent,
  ctx: SequenceContext,
): SequenceState {
  if (state.phase === 'motif') {
    if (event.type === 'MOTIF_IMPACT') return { ...state, isMotifAbsorbing: true };
    if (event.type === 'FINISH_MOTIF') return enterPostMotifPhase(state, ctx, event);
    return state;
  }
  if (state.phase === 'stoneFill' && event.type === 'FINISH_STONE_FILL') {
    return {
      ...state,
      phase: ctx.toLevelNumber ? 'pawn' : 'done',
      isPawnMoving: Boolean(ctx.toLevelNumber) && ctx.advancePawn !== false,
    };
  }
  return state;
}

export function handleBuildEvents(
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

export function handlePawnAndObjectiveEvents(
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
