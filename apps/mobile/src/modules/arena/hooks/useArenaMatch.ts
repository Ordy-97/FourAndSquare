import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlayerId } from '@fourandsquare/game-core';
import type { ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession } from '../storage/arenaStorage.js';
import { useArenaChat } from './useArenaChat.js';
import { useArenaMatchActions } from './useArenaMatchActions.js';
import { useTrackArenaMatchStarted } from './useArenaMatchAnalytics.js';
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

type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';

interface MatchGameplayParams {
  readonly room: ArenaRoom | null;
  readonly myRole: PlayerId | null;
  readonly sessionToken: string | null;
  readonly serverOffsetMs: number;
  readonly applyRoomUpdate: ReturnType<typeof useApplyRoomUpdate>['applyRoomUpdate'];
  readonly onError: (code: string) => void;
  readonly syncNow: () => Promise<void>;
}

function useMatchGameplay(p: MatchGameplayParams) {
  const timers = useArenaTimers({
    room: p.room,
    sessionToken: p.sessionToken,
    serverOffsetMs: p.serverOffsetMs,
    onRoomSync: p.applyRoomUpdate,
  });
  const actions = useArenaMatchActions({
    room: p.room,
    myRole: p.myRole,
    sessionToken: p.sessionToken,
    applyRoomUpdate: p.applyRoomUpdate,
    onError: p.onError,
    onSyncFallback: p.syncNow,
  });
  return { timers, actions };
}

export function useArenaMatch(code: string, onNavigateRoom: (nextCode: string) => void) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connected');
  const syncState = useApplyRoomUpdate(code, onNavigateRoom);
  const { room, animations, serverOffsetMs, applyRoomUpdate } = syncState;
  const { myRole, sessionToken, errorCode, setErrorCode, syncNow } = useRoomLoader(
    code,
    room,
    applyRoomUpdate,
  );
  useTrackArenaMatchStarted(room);
  const chat = useArenaChat(room?.id ?? null, myRole, sessionToken);
  useRoomRealtimeSync({
    roomId: room?.id ?? null,
    roomCode: room?.code ?? null,
    onRoomUpdate: applyRoomUpdate,
    onChat: chat.handleIncomingChat,
    onStatus: setConnectionStatus,
    syncNow,
  });
  const { timers, actions } = useMatchGameplay({
    room,
    myRole,
    sessionToken,
    serverOffsetMs,
    applyRoomUpdate,
    onError: setErrorCode,
    syncNow,
  });
  return {
    room,
    myRole,
    animations,
    connectionStatus,
    errorCode,
    timers,
    chat,
    ...actions,
    syncNow,
  };
}
