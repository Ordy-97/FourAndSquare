import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../../../services/supabaseClient.js';
import {
  arenaBroadcastMoveSchema,
  mapChatRow,
  mapRoomRow,
  type ArenaBroadcastMove,
} from '../model/index.js';
import type { ArenaRoomSubscriptionCallbacks } from './arenaTransportPort.js';

const BROADCAST_EVENT_MOVE = 'pending_move';
const activeChannels = new Map<string, RealtimeChannel>();

function forwardStatus(
  status: string,
  onStatusChange?: ArenaRoomSubscriptionCallbacks['onStatusChange'],
): void {
  if (!onStatusChange) return;
  if (status === 'SUBSCRIBED') onStatusChange('connected');
  else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatusChange('reconnecting');
  else if (status === 'CLOSED') onStatusChange('disconnected');
}

export function sendArenaBroadcastMove(roomId: string, move: ArenaBroadcastMove): void {
  const channel = activeChannels.get(roomId);
  if (!channel) return;
  void channel.send({
    type: 'broadcast',
    event: BROADCAST_EVENT_MOVE,
    payload: move,
  });
}

function attachChannelListeners(
  channel: RealtimeChannel,
  roomId: string,
  callbacks: ArenaRoomSubscriptionCallbacks,
): RealtimeChannel {
  return channel
    .on('broadcast', { event: BROADCAST_EVENT_MOVE }, ({ payload }) => {
      const parsed = arenaBroadcastMoveSchema.safeParse(payload);
      if (parsed.success) callbacks.onBroadcastMove?.(parsed.data);
    })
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
    );
}

export function subscribeArenaRealtimeChannel(
  roomId: string,
  code: string,
  callbacks: ArenaRoomSubscriptionCallbacks,
): () => void {
  const rawChannel = supabase.channel(`arena:room:${code}`, {
    config: { broadcast: { self: false } },
  });
  const channel = attachChannelListeners(rawChannel, roomId, callbacks).subscribe((status) =>
    forwardStatus(status, callbacks.onStatusChange),
  );
  activeChannels.set(roomId, channel);
  return () => {
    if (activeChannels.get(roomId) === channel) activeChannels.delete(roomId);
    void supabase.removeChannel(channel);
  };
}
