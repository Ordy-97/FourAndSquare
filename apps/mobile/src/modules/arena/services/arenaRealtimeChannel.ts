import { supabase } from '../../../services/supabaseClient.js';
import { mapChatRow, mapRoomRow } from '../model/index.js';
import type { ArenaRoomSubscriptionCallbacks } from './arenaTransportPort.js';

function forwardStatus(
  status: string,
  onStatusChange?: ArenaRoomSubscriptionCallbacks['onStatusChange'],
): void {
  if (!onStatusChange) return;
  if (status === 'SUBSCRIBED') onStatusChange('connected');
  else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatusChange('reconnecting');
  else if (status === 'CLOSED') onStatusChange('disconnected');
}

export function subscribeArenaRealtimeChannel(
  roomId: string,
  code: string,
  callbacks: ArenaRoomSubscriptionCallbacks,
): () => void {
  const channel = supabase
    .channel(`arena:room:${code}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'arena_rooms', filter: `id=eq.${roomId}` },
      (payload) => {
        try {
          callbacks.onRoomUpdate(mapRoomRow(payload.new));
        } catch {
          // Ignore malformed payload
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'arena_chat_messages',
        filter: `room_id=eq.${roomId}`,
      },
      (payload) => {
        try {
          callbacks.onChatMessage(mapChatRow(payload.new));
        } catch {
          // Ignore malformed payload
        }
      },
    )
    .subscribe((status) => forwardStatus(status, callbacks.onStatusChange));

  return () => {
    void supabase.removeChannel(channel);
  };
}
