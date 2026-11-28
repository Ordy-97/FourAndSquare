import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlayerId } from '@fourandsquare/game-core';
import type { ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession } from '../storage/arenaStorage.js';
import { useArenaChat } from './useArenaChat.js';
import { useArenaMatchActions } from './useArenaMatchActions.js';
import { useApplyRoomUpdate, useRoomRealtimeSync } from './useArenaMatchSync.js';
import { useArenaTimers } from './useArenaTimers.js';

function resolveMyRole(room: ArenaRoom | null, playerId: string | null): PlayerId | null {
  if (!room || !playerId) return null;
  return room.hostId === playerId ? 'player1' : room.guestId === playerId ? 'player2' : null;
}

function useRoomLoader(
  code: string,
  room: ArenaRoom | null,
  applyRoomUpdate: ReturnType<typeof useApplyRoomUpdate>['applyRoomUpdate'],
) {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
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

export function useArenaMatch(code: string, onNavigateRoom: (nextCode: string) => void) {
  const [connectionStatus, setConnectionStatus] = useState<
    'connected' | 'reconnecting' | 'disconnected'
  >('connected');
  const syncState = useApplyRoomUpdate(code, onNavigateRoom);
  const { myRole, sessionToken, errorCode, setErrorCode, syncNow } = useRoomLoader(
    code,
    syncState.room,
    syncState.applyRoomUpdate,
  );
  const chat = useArenaChat(syncState.room?.id ?? null, myRole, sessionToken);
  useRoomRealtimeSync({
    roomId: syncState.room?.id ?? null,
    roomCode: syncState.room?.code ?? null,
    onRoomUpdate: syncState.applyRoomUpdate,
    onChat: chat.handleIncomingChat,
    onStatus: setConnectionStatus,
    syncNow,
  });
  const timers = useArenaTimers({
    room: syncState.room,
    sessionToken,
    serverOffsetMs: syncState.serverOffsetMs,
    onRoomSync: syncState.applyRoomUpdate,
  });
  const actions = useArenaMatchActions({
    room: syncState.room,
    myRole,
    sessionToken,
    applyRoomUpdate: syncState.applyRoomUpdate,
    onError: setErrorCode,
    onSyncFallback: syncNow,
  });
  return {
    room: syncState.room,
    myRole,
    animations: syncState.animations,
    connectionStatus,
    errorCode,
    timers,
    chat,
    ...actions,
    syncNow,
  };
}
