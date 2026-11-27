import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PlayerId } from '@fourandsquare/game-core';
import type { ArenaChatMessage, ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';
import { useArenaChat } from './useArenaChat.js';
import { useArenaMatchActions } from './useArenaMatchActions.js';
import {
  emitArenaRoomEffects,
  syncArenaWalletOnUpdate,
  useArenaBoardEffects,
} from './useArenaMatchEffects.js';
import { useArenaTimers } from './useArenaTimers.js';

function resolveMyRole(room: ArenaRoom | null, playerId: string | null): PlayerId | null {
  if (!room || !playerId) return null;
  if (room.hostId === playerId) return 'player1';
  return room.guestId === playerId ? 'player2' : null;
}

function useRoomRealtimeSync(params: {
  readonly roomId: string | null;
  readonly roomCode: string | null;
  readonly onRoomUpdate: (next: ArenaRoom) => void;
  readonly onChat: (msg: ArenaChatMessage) => void;
  readonly onStatus: (s: 'connected' | 'reconnecting' | 'disconnected') => void;
  readonly syncNow: () => Promise<void>;
}) {
  const { roomId, roomCode, onRoomUpdate, onChat, onStatus, syncNow } = params;
  useEffect(() => {
    if (!roomId || !roomCode) return;
    const unsub = resolveArenaTransport().subscribeToRoom(roomId, roomCode, {
      onRoomUpdate,
      onChatMessage: onChat,
      onStatusChange: onStatus,
    });
    const onVisible = () => {
      if (document.visibilityState === 'visible') void syncNow();
    };
    window.addEventListener('online', syncNow);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      unsub();
      window.removeEventListener('online', syncNow);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [onChat, onRoomUpdate, onStatus, roomCode, roomId, syncNow]);
}

export function useArenaMatch(code: string, onNavigateRoom: (nextCode: string) => void) {
  const [room, setRoom] = useState<ArenaRoom | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<
    'connected' | 'reconnecting' | 'disconnected'
  >('connected');
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const prevRoomRef = useRef<ArenaRoom | null>(null);
  const { animations, effectsHandler } = useArenaBoardEffects();

  const applyRoomUpdate = useCallback(
    (next: ArenaRoom, serverNowMs?: number, updatedPlayer?: ArenaPlayerProfile | null) => {
      if (serverNowMs !== undefined) setServerOffsetMs(serverNowMs - Date.now());
      const prev = prevRoomRef.current;
      if (prev && prev.id === next.id && next.stateVersion < prev.stateVersion) return;
      if (prev && next.stateVersion > prev.stateVersion)
        emitArenaRoomEffects(prev, next, effectsHandler);
      prevRoomRef.current = next;
      setRoom(next);
      void syncArenaWalletOnUpdate(prev, next, updatedPlayer);
      if (next.rematchRoomCode && next.rematchRoomCode !== code) {
        void updateArenaSession({ activeRoomCode: next.rematchRoomCode });
        onNavigateRoom(next.rematchRoomCode);
      }
    },
    [code, effectsHandler, onNavigateRoom],
  );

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
  const chat = useArenaChat(room?.id ?? null, myRole, sessionToken);
  useRoomRealtimeSync({
    roomId: room?.id ?? null,
    roomCode: room?.code ?? null,
    onRoomUpdate: applyRoomUpdate,
    onChat: chat.handleIncomingChat,
    onStatus: setConnectionStatus,
    syncNow,
  });
  const timers = useArenaTimers({
    room,
    sessionToken,
    serverOffsetMs,
    onRoomSync: applyRoomUpdate,
  });
  const actions = useArenaMatchActions({
    room,
    myRole,
    sessionToken,
    applyRoomUpdate,
    onError: setErrorCode,
    onSyncFallback: syncNow,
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
