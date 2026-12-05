import { useEffect } from 'react';
import type { ArenaBroadcastMove, ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { useArenaOptimisticState } from './useArenaOptimisticState.js';

export function useRoomRealtimeSync(params: {
  readonly roomId: string | null;
  readonly roomCode: string | null;
  readonly onRoomUpdate: (next: ArenaRoom) => void;
  readonly onBroadcastMove?: (move: ArenaBroadcastMove) => void;
  readonly onChat: (msg: ArenaChatMessage) => void;
  readonly onStatus: (s: 'connected' | 'reconnecting' | 'disconnected') => void;
  readonly syncNow: () => Promise<void>;
}) {
  const { roomId, roomCode, onRoomUpdate, onBroadcastMove, onChat, onStatus, syncNow } = params;
  useEffect(() => {
    if (!roomId || !roomCode) return;
    const unsub = resolveArenaTransport().subscribeToRoom(roomId, roomCode, {
      onRoomUpdate,
      onBroadcastMove,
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
  }, [onBroadcastMove, onChat, onRoomUpdate, onStatus, roomCode, roomId, syncNow]);
}

export const useApplyRoomUpdate = useArenaOptimisticState;
