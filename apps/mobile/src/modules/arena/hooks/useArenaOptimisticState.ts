import { useCallback, useMemo, useRef, useState } from 'react';
import type { PlayerId, Point } from '@fourandsquare/game-core';
import {
  type ArenaBroadcastMove,
  type ArenaPendingMove,
  type ArenaPlayerProfile,
  type ArenaRoom,
} from '../model/index.js';
import {
  projectDisplayRoom,
  reconcileConfirmedRoom,
  tryApplyPendingMove,
  type OptimisticRefs,
} from './optimisticReconcile.js';
import { useArenaBoardEffects } from './useArenaMatchEffects.js';

const ROLLBACK_SHAKE_MS = 320;
type EffectsHandler = ReturnType<typeof useArenaBoardEffects>['effectsHandler'];
type AddAnimation = ReturnType<typeof useArenaBoardEffects>['addAnimation'];

function useRollbackPendingMove(
  refs: OptimisticRefs,
  addAnimation: AddAnimation,
  setPendingMove: (m: ArenaPendingMove | null) => void,
) {
  return useCallback(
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
}

function usePendingActions(
  refs: OptimisticRefs,
  effectsHandler: EffectsHandler,
  addAnimation: AddAnimation,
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
      const applied = tryApplyPendingMove({
        move: payload,
        origin: 'local',
        refs,
        effectsHandler,
        setPendingMove,
      });
      return applied ? payload : null;
    },
    [effectsHandler, refs, setPendingMove],
  );
  const handleBroadcastMove = useCallback(
    (move: ArenaBroadcastMove) => {
      tryApplyPendingMove({ move, origin: 'broadcast', refs, effectsHandler, setPendingMove });
    },
    [effectsHandler, refs, setPendingMove],
  );
  const rollbackLocalPendingMove = useRollbackPendingMove(refs, addAnimation, setPendingMove);
  return { applyLocalOptimisticMove, handleBroadcastMove, rollbackLocalPendingMove };
}

function useOptimisticStateBag(initialRoom: ArenaRoom | null) {
  const [confirmedRoom, setConfirmedRoom] = useState<ArenaRoom | null>(initialRoom);
  const [pendingMove, setPendingMove] = useState<ArenaPendingMove | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const confirmedRef = useRef<ArenaRoom | null>(initialRoom);
  const pendingRef = useRef<ArenaPendingMove | null>(null);
  const lastEffectRoomRef = useRef<ArenaRoom | null>(initialRoom);
  const seenMoveIdsRef = useRef<Set<string>>(new Set());
  const refs = useMemo<OptimisticRefs>(
    () => ({ confirmedRef, pendingRef, lastEffectRoomRef, seenMoveIdsRef }),
    [],
  );
  const stable = useMemo(
    () => ({ setConfirmedRoom, setPendingMove, setServerOffsetMs, refs }),
    [refs],
  );
  return { confirmedRoom, pendingMove, serverOffsetMs, stable };
}

function useApplyConfirmedRoom(
  code: string,
  onNavigateRoom: (nextCode: string) => void,
  effectsHandler: ReturnType<typeof useArenaBoardEffects>['effectsHandler'],
  stable: ReturnType<typeof useOptimisticStateBag>['stable'],
) {
  return useCallback(
    (next: ArenaRoom, serverNowMs?: number, updatedPlayer?: ArenaPlayerProfile | null) => {
      if (serverNowMs !== undefined) stable.setServerOffsetMs(serverNowMs - Date.now());
      reconcileConfirmedRoom({
        next,
        code,
        refs: stable.refs,
        effectsHandler,
        onNavigateRoom,
        updatedPlayer,
        setConfirmedRoom: stable.setConfirmedRoom,
        setPendingMove: stable.setPendingMove,
      });
    },
    [code, effectsHandler, onNavigateRoom, stable],
  );
}

export function useArenaOptimisticState(
  code: string,
  onNavigateRoom: (nextCode: string) => void,
  initialRoom: ArenaRoom | null = null,
) {
  const { confirmedRoom, pendingMove, serverOffsetMs, stable } = useOptimisticStateBag(initialRoom);
  const { animations, effectsHandler, addAnimation } = useArenaBoardEffects();
  const room = useMemo(
    () => projectDisplayRoom(confirmedRoom, pendingMove),
    [confirmedRoom, pendingMove],
  );
  const pendingPoints = useMemo(() => (pendingMove ? [pendingMove.move] : []), [pendingMove]);
  const applyRoomUpdate = useApplyConfirmedRoom(code, onNavigateRoom, effectsHandler, stable);
  const actions = usePendingActions(
    stable.refs,
    effectsHandler,
    addAnimation,
    stable.setPendingMove,
  );
  return {
    room,
    confirmedRoom,
    pendingMove,
    pendingPoints,
    serverOffsetMs,
    animations,
    applyRoomUpdate,
    ...actions,
  };
}
