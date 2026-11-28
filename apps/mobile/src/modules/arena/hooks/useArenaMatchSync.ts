import { useCallback, useEffect, useRef, useState } from 'react';
import type { ArenaChatMessage, ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import {
  emitArenaRoomEffects,
  syncArenaWalletOnUpdate,
  useArenaBoardEffects,
} from './useArenaMatchEffects.js';
import { updateArenaSession } from '../storage/arenaStorage.js';

export function useRoomRealtimeSync(params: {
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

export function useApplyRoomUpdate(code: string, onNavigateRoom: (nextCode: string) => void) {
  const [room, setRoom] = useState<ArenaRoom | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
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

  return { room, serverOffsetMs, animations, applyRoomUpdate };
}
