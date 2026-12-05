import { useCallback, useMemo, useRef, useState } from 'react';
import type { PlayerId, Point } from '@fourandsquare/game-core';
import {
  validateAndProjectOptimisticMove,
  type ArenaBroadcastMove,
  type ArenaPendingMove,
  type ArenaPlayerProfile,
  type ArenaRoom,
} from '../model/index.js';
import {
  reconcileConfirmedRoom,
  tryApplyPendingMove,
  type OptimisticRefs,
} from './optimisticReconcile.js';
import { useArenaBoardEffects } from './useArenaMatchEffects.js';

const ROLLBACK_SHAKE_MS = 320;

function usePendingActions(
  refs: OptimisticRefs,
  effectsHandler: ReturnType<typeof useArenaBoardEffects>['effectsHandler'],
  addAnimation: ReturnType<typeof useArenaBoardEffects>['addAnimation'],
  setPendingMove: (m: ArenaPendingMove | null) => void,
) {
  const applyLocalOptimisticMove = useCallback(
    (move: Point, myRole: PlayerId, clientMoveId: string): ArenaBroadcastMove | null => {
      const confirmed = refs.confirmedRef.current;
      if (!confirmed) return null;
      const payload: ArenaBroadcastMove = {
        roomId: confirmed.id,
        clientMoveId,
        playerRole: myRole,
        move,
        baseStateVersion: confirmed.stateVersion,
      };
      return tryApplyPendingMove({
        move: payload,
        origin: 'local',
        refs,
        effectsHandler,
        setPendingMove,
      })
        ? payload
        : null;
    },
    [effectsHandler, refs, setPendingMove],
  );
  const handleBroadcastMove = useCallback(
    (move: ArenaBroadcastMove) => {
      tryApplyPendingMove({ move, origin: 'broadcast', refs, effectsHandler, setPendingMove });
    },
    [effectsHandler, refs, setPendingMove],
  );
  const rollbackLocalPendingMove = useCallback(
    (clientMoveId: string) => {
      const pending = refs.pendingRef.current;
      if (!pending || pending.clientMoveId !== clientMoveId) return;
      refs.pendingRef.current = null;
      setPendingMove(null);
      refs.seenMoveIdsRef.current.delete(clientMoveId);
      refs.lastEffectRoomRef.current = refs.confirmedRef.current;
      addAnimation({
        type: 'point_shake',
        point: pending.move,
        startMs: Date.now(),
        durationMs: ROLLBACK_SHAKE_MS,
      });
    },
    [addAnimation, refs, setPendingMove],
  );
  return { applyLocalOptimisticMove, handleBroadcastMove, rollbackLocalPendingMove };
}

export function useArenaOptimisticState(code: string, onNavigateRoom: (nextCode: string) => void) {
  const [confirmedRoom, setConfirmedRoom] = useState<ArenaRoom | null>(null);
  const [pendingMove, setPendingMove] = useState<ArenaPendingMove | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const confirmedRef = useRef<ArenaRoom | null>(null);
  const pendingRef = useRef<ArenaPendingMove | null>(null);
  const lastEffectRoomRef = useRef<ArenaRoom | null>(null);
  const seenMoveIdsRef = useRef<Set<string>>(new Set());
  const refs = useMemo<OptimisticRefs>(
    () => ({ confirmedRef, pendingRef, lastEffectRoomRef, seenMoveIdsRef }),
    [],
  );
  const { animations, effectsHandler, addAnimation } = useArenaBoardEffects();

  const room = useMemo(() => {
    if (!confirmedRoom || !pendingMove || pendingMove.roomId !== confirmedRoom.id)
      return confirmedRoom;
    return (
      validateAndProjectOptimisticMove(confirmedRoom, pendingMove.playerRole, pendingMove.move)
        ?.nextRoom ?? confirmedRoom
    );
  }, [confirmedRoom, pendingMove]);
  const pendingPoints = useMemo(() => (pendingMove ? [pendingMove.move] : []), [pendingMove]);

  const applyRoomUpdate = useCallback(
    (next: ArenaRoom, serverNowMs?: number, updatedPlayer?: ArenaPlayerProfile | null) => {
      if (serverNowMs !== undefined) setServerOffsetMs(serverNowMs - Date.now());
      reconcileConfirmedRoom({
        next,
        code,
        refs,
        effectsHandler,
        setConfirmedRoom,
        setPendingMove,
        onNavigateRoom,
        updatedPlayer,
      });
    },
    [code, effectsHandler, onNavigateRoom, refs],
  );
  const pendingActions = usePendingActions(refs, effectsHandler, addAnimation, setPendingMove);
  return {
    room,
    confirmedRoom,
    pendingMove,
    pendingPoints,
    serverOffsetMs,
    animations,
    applyRoomUpdate,
    ...pendingActions,
  };
}
