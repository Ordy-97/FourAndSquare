import { useCallback, useRef, type MutableRefObject } from 'react';
import type { PlayerId, Point } from '@fourandsquare/game-core';
import type { ArenaBroadcastMove, ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';

interface UseMatchActionsOptions {
  readonly room: ArenaRoom | null;
  readonly confirmedRoom: ArenaRoom | null;
  readonly myRole: PlayerId | null;
  readonly sessionToken: string | null;
  readonly applyRoomUpdate: (r: ArenaRoom, now?: number, p?: ArenaPlayerProfile | null) => void;
  readonly applyLocalOptimisticMove: (
    move: Point,
    myRole: PlayerId,
    clientMoveId: string,
  ) => ArenaBroadcastMove | null;
  readonly rollbackLocalPendingMove: (clientMoveId: string) => void;
  readonly onError: (code: string) => void;
  readonly onSyncFallback: () => Promise<void>;
}

function logDevLatency(label: string, startMs: number, moveId: string): void {
  if (!import.meta.env.DEV) return;
  console.info(
    `[arena:latency] ${label}: ${(performance.now() - startMs).toFixed(1)} ms (${moveId})`,
  );
}

async function submitOptimisticMove(
  opts: UseMatchActionsOptions,
  move: Point,
  isSubmittingRef: MutableRefObject<boolean>,
): Promise<void> {
  const { confirmedRoom, myRole, sessionToken } = opts;
  if (!confirmedRoom || !sessionToken || !myRole || isSubmittingRef.current) return;
  if (confirmedRoom.status !== 'playing' || confirmedRoom.activePlayer !== myRole) return;
  const clientMoveId = `${confirmedRoom.id}:${confirmedRoom.stateVersion}:${myRole}:${move.row},${move.col}`;
  const tapAtMs = performance.now();
  const broadcastMove = opts.applyLocalOptimisticMove(move, myRole, clientMoveId);
  if (!broadcastMove) return;
  logDevLatency('tap->display', tapAtMs, clientMoveId);
  isSubmittingRef.current = true;
  try {
    resolveArenaTransport().broadcastMove(confirmedRoom.id, confirmedRoom.code, broadcastMove);
    const res = await resolveArenaTransport().submitMove(
      { roomId: confirmedRoom.id, clientMoveId, move },
      sessionToken,
    );
    logDevLatency('tap->server', tapAtMs, clientMoveId);
    opts.applyRoomUpdate(res.room, res.serverNowMs, res.player);
  } catch (err) {
    opts.rollbackLocalPendingMove(clientMoveId);
    logDevLatency('tap->rejected', tapAtMs, clientMoveId);
    opts.onError(err instanceof Error ? err.message : 'MOVE_FAILED');
    void opts.onSyncFallback();
  } finally {
    isSubmittingRef.current = false;
  }
}

function usePlayMoveAction(opts: UseMatchActionsOptions) {
  const isSubmittingRef = useRef(false);
  return useCallback((move: Point) => submitOptimisticMove(opts, move, isSubmittingRef), [opts]);
}

export function useArenaMatchActions(opts: UseMatchActionsOptions) {
  const { room, sessionToken, applyRoomUpdate, onError, onSyncFallback } = opts;
  const playMove = usePlayMoveAction(opts);

  const setReady = useCallback(async () => {
    if (!room || !sessionToken) return;
    try {
      const res = await resolveArenaTransport().setReady(room.id, sessionToken);
      applyRoomUpdate(res.room, res.serverNowMs, res.player);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'READY_FAILED');
      void onSyncFallback();
    }
  }, [applyRoomUpdate, onError, onSyncFallback, room, sessionToken]);

  const abandonMatch = useCallback(async () => {
    if (!room || !sessionToken) return;
    const res = await resolveArenaTransport().abandonMatch(room.id, sessionToken);
    applyRoomUpdate(res.room, res.serverNowMs, res.player);
  }, [applyRoomUpdate, room, sessionToken]);

  const requestRematch = useCallback(async () => {
    if (!room || !sessionToken) return;
    const res = await resolveArenaTransport().requestRematch(room.id, sessionToken);
    applyRoomUpdate(res.room, res.serverNowMs, res.player);
  }, [applyRoomUpdate, room, sessionToken]);

  return { playMove, setReady, abandonMatch, requestRematch };
}
