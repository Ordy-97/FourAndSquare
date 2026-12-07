import { useEffect } from 'react';
import type { ArenaBroadcastMove, ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { useArenaChat } from './useArenaChat.js';
import { useTrackArenaMatchStarted } from './useArenaMatchAnalytics.js';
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

export function useMatchChatAndRealtime(p: {
  readonly room: ArenaRoom | null;
  readonly myRole: 'player1' | 'player2' | null;
  readonly sessionToken: string | null;
  readonly applyRoomUpdate: (r: ArenaRoom) => void;
  readonly handleBroadcastMove: (move: ArenaBroadcastMove) => void;
  readonly onStatus: (s: 'connected' | 'reconnecting' | 'disconnected') => void;
  readonly syncNow: () => Promise<void>;
}) {
  useTrackArenaMatchStarted(p.room);
  const chat = useArenaChat(p.room?.id ?? null, p.myRole, p.sessionToken);
  useRoomRealtimeSync({
    roomId: p.room?.id ?? null,
    roomCode: p.room?.code ?? null,
    onRoomUpdate: p.applyRoomUpdate,
    onBroadcastMove: p.handleBroadcastMove,
    onChat: chat.handleIncomingChat,
    onStatus: p.onStatus,
    syncNow: p.syncNow,
  });
  return chat;
}
