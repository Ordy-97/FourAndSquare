import { useCallback, useRef } from 'react';
import type { PlayerId, Point } from '@fourandsquare/game-core';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';

interface UseMatchActionsOptions {
  readonly room: ArenaRoom | null;
  readonly myRole: PlayerId | null;
  readonly sessionToken: string | null;
  readonly applyRoomUpdate: (r: ArenaRoom, now?: number, p?: ArenaPlayerProfile | null) => void;
  readonly onError: (code: string) => void;
  readonly onSyncFallback: () => Promise<void>;
}

function usePlayMoveAction(opts: UseMatchActionsOptions) {
  const { room, myRole, sessionToken, applyRoomUpdate, onError, onSyncFallback } = opts;
  const isSubmittingRef = useRef(false);
  return useCallback(
    async (move: Point) => {
      if (!room || !sessionToken || !myRole || isSubmittingRef.current) return;
      if (room.status !== 'playing' || room.activePlayer !== myRole) return;
      isSubmittingRef.current = true;
      try {
        const clientMoveId = `${room.id}:${room.stateVersion}:${myRole}:${move.row},${move.col}`;
        const res = await resolveArenaTransport().submitMove(
          { roomId: room.id, clientMoveId, move },
          sessionToken,
        );
        applyRoomUpdate(res.room, res.serverNowMs, res.player);
      } catch (err) {
        onError(err instanceof Error ? err.message : 'MOVE_FAILED');
        void onSyncFallback();
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [applyRoomUpdate, myRole, onError, onSyncFallback, room, sessionToken],
  );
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
