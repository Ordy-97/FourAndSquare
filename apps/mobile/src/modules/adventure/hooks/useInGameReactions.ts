import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { GameState, Point, Square, TacticalMoveType } from '@fourandsquare/game-core';
import { useEconomyStore } from '../../economy/index.js';
import { evaluateMoveReactions } from '../services/evaluateMoveReactions.js';
import {
  createReactionQueueState,
  enqueueReaction,
  tickReactionQueue,
  type ActiveReaction,
  type ReactionCandidate,
} from '../services/reactionQueue.js';
import { getReactionHistory, markClosed3x3Seen } from '../storage/statsStorage.js';

function useReactionTicker(
  hasItems: boolean,
  setQueueState: Dispatch<SetStateAction<ReturnType<typeof createReactionQueueState>>>,
): void {
  useEffect(() => {
    if (!hasItems) return;
    const id = setInterval(() => {
      setQueueState((prev) => tickReactionQueue(prev, Date.now()));
    }, 250);
    return () => clearInterval(id);
  }, [hasItems, setQueueState]);
}

function computeHumanReactions(input: {
  readonly levelId: string;
  readonly stateBefore: GameState;
  readonly stateAfter: GameState;
  readonly move: Point;
  readonly closedSquares: readonly Square[];
}): readonly ReactionCandidate[] {
  const history = getReactionHistory(input.levelId);
  const evaluated = evaluateMoveReactions({
    stateBefore: input.stateBefore,
    stateAfter: input.stateAfter,
    move: input.move,
    closedSquares: input.closedSquares,
    hasClosed3x3Before: history.hasClosed3x3,
    bestMovesBefore: history.bestMoves,
    currentWinStreak: useEconomyStore.getState().winStreak ?? 0,
  });
  if (evaluated.closed3x3Now) void markClosed3x3Seen();
  return evaluated.reactions;
}

export function useInGameReactions(levelId: string) {
  const [queueState, setQueueState] = useState(createReactionQueueState);
  useReactionTicker(Boolean(queueState.active) || queueState.queue.length > 0, setQueueState);

  const pushAll = useCallback((candidates: readonly ReactionCandidate[]) => {
    if (candidates.length === 0) return;
    const now = Date.now();
    setQueueState((prev) => candidates.reduce((acc, c) => enqueueReaction(acc, c, now), prev));
  }, []);

  const onTacticalReaction = useCallback(
    (type: TacticalMoveType) => {
      pushAll([{ kind: type === 'fork' ? 'fork' : 'block', tone: 'primary' }]);
    },
    [pushAll],
  );

  const onHumanMoveReaction = useCallback(
    (
      stateBefore: GameState,
      stateAfter: GameState,
      move: Point,
      closedSquares: readonly Square[],
    ) => {
      pushAll(computeHumanReactions({ levelId, stateBefore, stateAfter, move, closedSquares }));
    },
    [levelId, pushAll],
  );

  return {
    activeReaction: queueState.active as ActiveReaction | null,
    onTacticalReaction,
    onHumanMoveReaction,
  };
}
