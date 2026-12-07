import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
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

function useReactionEmitEffect(
  active: ActiveReaction | null,
  onShowReaction?: (reaction: ActiveReaction) => void,
): void {
  const lastIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!active || active.id === lastIdRef.current) return;
    lastIdRef.current = active.id;
    onShowReaction?.(active);
  }, [active, onShowReaction]);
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
  return evaluated.reactions.map((r) => ({ ...r, point: input.move }));
}

export function useInGameReactions(
  levelId: string,
  onShowReaction?: (reaction: ActiveReaction) => void,
) {
  const [queueState, setQueueState] = useState(createReactionQueueState);
  useReactionTicker(Boolean(queueState.active) || queueState.queue.length > 0, setQueueState);
  useReactionEmitEffect(queueState.active, onShowReaction);

  const pushAll = useCallback((candidates: readonly ReactionCandidate[]) => {
    if (candidates.length === 0) return;
    const now = Date.now();
    setQueueState((prev) => candidates.reduce((acc, c) => enqueueReaction(acc, c, now), prev));
  }, []);

  const onTacticalReaction = useCallback(
    (type: TacticalMoveType, point: Point) => {
      pushAll([{ kind: type === 'fork' ? 'fork' : 'block', tone: 'primary', point }]);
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

  return { onTacticalReaction, onHumanMoveReaction };
}
