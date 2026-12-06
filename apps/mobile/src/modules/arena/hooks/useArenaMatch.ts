import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlayerId, Point } from '@fourandsquare/game-core';
import type { ArenaBroadcastMove, ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession } from '../storage/arenaStorage.js';
import type { MatchReadyHandoff } from './useArenaLobby.js';
import { useArenaMatchActions } from './useArenaMatchActions.js';
import { useApplyRoomUpdate, useMatchChatAndRealtime } from './useArenaMatchSync.js';
import { useArenaTimers } from './useArenaTimers.js';

function resolveMyRole(room: ArenaRoom | null, playerId: string | null): PlayerId | null {
  if (!room || !playerId) return null;
  return room.hostId === playerId ? 'player1' : room.guestId === playerId ? 'player2' : null;
}

interface RoomLoaderParams {
  readonly code: string;
  readonly room: ArenaRoom | null;
  readonly handoff?: MatchReadyHandoff;
  readonly applyRoomUpdate: (r: ArenaRoom, now?: number, p?: ArenaPlayerProfile | null) => void;
}

function useRoomLoader({ code, room, handoff, applyRoomUpdate }: RoomLoaderParams) {
  const [playerId, setPlayerId] = useState<string | null>(() => handoff?.initialPlayerId ?? null);
  const [sessionToken, setSessionToken] = useState<string | null>(
    () => handoff?.initialSessionToken ?? null,
  );
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const syncNow = useCallback(async () => {
    const local = await loadArenaSession();
    setPlayerId(local.playerId);
    setSessionToken(local.sessionToken);
    if (!local.sessionToken) return;
    try {
      const res = await resolveArenaTransport().getRoom(code, local.sessionToken);
      applyRoomUpdate(res.room, res.serverNowMs, res.player);
    } catch (err) {
      setErrorCode(err instanceof Error ? err.message : 'ROOM_LOAD_ERROR');
    }
  }, [applyRoomUpdate, code]);

  useEffect(() => {
    void syncNow();
  }, [syncNow]);
  const myRole = useMemo(() => resolveMyRole(room, playerId), [playerId, room]);
  return { myRole, sessionToken, errorCode, setErrorCode, syncNow };
}

type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';

interface MatchGameplayParams {
  readonly room: ArenaRoom | null;
  readonly confirmedRoom: ArenaRoom | null;
  readonly isMovePending: boolean;
  readonly myRole: PlayerId | null;
  readonly sessionToken: string | null;
  readonly serverOffsetMs: number;
  readonly applyRoomUpdate: (r: ArenaRoom, now?: number, p?: ArenaPlayerProfile | null) => void;
  readonly applyLocalOptimisticMove: (
    move: Point,
    myRole: PlayerId,
    clientMoveId: string,
  ) => ArenaBroadcastMove | null;
  readonly rollbackLocalPendingMove: (clientMoveId: string) => void;
  readonly onError: (code: string) => void;
  readonly syncNow: () => Promise<void>;
}

function useMatchGameplay(p: MatchGameplayParams) {
  const timers = useArenaTimers({
    room: p.room,
    sessionToken: p.sessionToken,
    serverOffsetMs: p.serverOffsetMs,
    isMovePending: p.isMovePending,
    onRoomSync: p.applyRoomUpdate,
  });
  const actions = useArenaMatchActions({
    room: p.room,
    confirmedRoom: p.confirmedRoom,
    myRole: p.myRole,
    sessionToken: p.sessionToken,
    applyRoomUpdate: p.applyRoomUpdate,
    applyLocalOptimisticMove: p.applyLocalOptimisticMove,
    rollbackLocalPendingMove: p.rollbackLocalPendingMove,
    onError: p.onError,
    onSyncFallback: p.syncNow,
  });
  return { timers, actions };
}

function resolveMatchedHandoff(handoff: MatchReadyHandoff | undefined, code: string) {
  return handoff?.initialRoom.code === code ? handoff : undefined;
}

function useArenaMatchBindings(
  s: ReturnType<typeof useApplyRoomUpdate>,
  loader: ReturnType<typeof useRoomLoader>,
  onStatus: (next: ConnectionStatus) => void,
) {
  const chat = useMatchChatAndRealtime({
    room: s.room,
    myRole: loader.myRole,
    sessionToken: loader.sessionToken,
    applyRoomUpdate: s.applyRoomUpdate,
    handleBroadcastMove: s.handleBroadcastMove,
    onStatus,
    syncNow: loader.syncNow,
  });
  const { timers, actions } = useMatchGameplay({
    ...s,
    isMovePending: Boolean(s.pendingMove),
    myRole: loader.myRole,
    sessionToken: loader.sessionToken,
    onError: loader.setErrorCode,
    syncNow: loader.syncNow,
  });
  return { chat, timers, actions };
}

export function useArenaMatch(
  code: string,
  onNavigateRoom: (nextCode: string) => void,
  handoff?: MatchReadyHandoff,
) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connected');
  const matched = resolveMatchedHandoff(handoff, code);
  const s = useApplyRoomUpdate(code, onNavigateRoom, matched?.initialRoom ?? null);
  const loader = useRoomLoader({
    code,
    room: s.room,
    handoff: matched,
    applyRoomUpdate: s.applyRoomUpdate,
  });
  const { chat, timers, actions } = useArenaMatchBindings(s, loader, setConnectionStatus);
  return {
    ...s,
    ...actions,
    myRole: loader.myRole,
    connectionStatus,
    errorCode: loader.errorCode,
    timers,
    chat,
    syncNow: loader.syncNow,
  };
}
