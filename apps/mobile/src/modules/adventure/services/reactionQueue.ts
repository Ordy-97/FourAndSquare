import type { Point } from '@fourandsquare/game-core';
import {
  REACTION_DISPLAY_MS,
  REACTION_KEYS,
  REACTION_MAX_PER_MATCH,
  REACTION_MIN_GAP_MS,
  REACTION_PRIORITY,
  type ReactionKind,
} from '../config/reactionConfig.js';

export interface ReactionCandidate {
  readonly kind: ReactionKind;
  readonly params?: Readonly<Record<string, string | number>>;
  readonly tone?: 'primary' | 'secondary' | 'success' | 'warning';
  readonly point?: Point;
}

export interface ActiveReaction extends ReactionCandidate {
  readonly id: string;
  readonly key: string;
  readonly priority: number;
  readonly shownAtMs: number;
}

export interface ReactionQueueState {
  readonly active: ActiveReaction | null;
  readonly queue: readonly ActiveReaction[];
  readonly lastShownAtMs: number | null;
  readonly shownCount: number;
  readonly seq: number;
}

export function createReactionQueueState(): ReactionQueueState {
  return { active: null, queue: [], lastShownAtMs: null, shownCount: 0, seq: 0 };
}

function canShowNow(state: ReactionQueueState, nowMs: number): boolean {
  if (state.active || state.shownCount >= REACTION_MAX_PER_MATCH) return false;
  if (state.lastShownAtMs === null) return true;
  return nowMs - state.lastShownAtMs >= REACTION_MIN_GAP_MS;
}

function sortByPriority(list: readonly ActiveReaction[]): readonly ActiveReaction[] {
  return [...list].sort((a, b) => b.priority - a.priority);
}

export function enqueueReaction(
  state: ReactionQueueState,
  candidate: ReactionCandidate,
  nowMs: number,
): ReactionQueueState {
  if (state.shownCount >= REACTION_MAX_PER_MATCH) return state;
  if (state.active?.kind === candidate.kind || state.queue.some((q) => q.kind === candidate.kind)) {
    return state;
  }
  const nextSeq = state.seq + 1;
  const item: ActiveReaction = {
    ...candidate,
    id: `${candidate.kind}-${nextSeq}`,
    key: REACTION_KEYS[candidate.kind],
    priority: REACTION_PRIORITY[candidate.kind],
    shownAtMs: nowMs,
  };
  if (canShowNow(state, nowMs)) {
    return {
      ...state,
      active: item,
      lastShownAtMs: nowMs,
      shownCount: state.shownCount + 1,
      seq: nextSeq,
    };
  }
  return { ...state, queue: sortByPriority([...state.queue, item]), seq: nextSeq };
}

export function tickReactionQueue(state: ReactionQueueState, nowMs: number): ReactionQueueState {
  const expired = state.active !== null && nowMs - state.active.shownAtMs >= REACTION_DISPLAY_MS;
  const clearedState = expired ? { ...state, active: null } : state;
  if (clearedState.queue.length === 0 || !canShowNow(clearedState, nowMs)) {
    return clearedState;
  }
  const [nextItem, ...rest] = clearedState.queue;
  if (!nextItem) return clearedState;
  return {
    ...clearedState,
    active: { ...nextItem, shownAtMs: nowMs },
    queue: rest,
    lastShownAtMs: nowMs,
    shownCount: clearedState.shownCount + 1,
  };
}
