import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { requirePlayer } from './auth.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { CHAT_COOLDOWN_MS, QUICK_CHAT_IDS, type PlayerId, type RoomRow } from './types.ts';

function validateChatPayload(body: Record<string, unknown>): { roomId: string; messageId: string } {
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  const messageId = typeof body.messageId === 'string' ? body.messageId : '';
  const isValid = QUICK_CHAT_IDS.includes(messageId as (typeof QUICK_CHAT_IDS)[number]);
  if (!roomId || !isValid) throw new ArenaApiError('INVALID_CHAT_MESSAGE', 400);
  return { roomId, messageId };
}

async function resolveChatSenderRole(
  supabase: SupabaseClient,
  roomId: string,
  playerId: string,
): Promise<PlayerId> {
  const { data, error } = await supabase
    .from('arena_rooms')
    .select('id, host_id, guest_id')
    .eq('id', roomId)
    .maybeSingle();
  if (error) throw new ArenaApiError(error.message, 500);
  if (!data) throw new ArenaApiError('ROOM_NOT_FOUND', 404);
  const room = data as Pick<RoomRow, 'id' | 'host_id' | 'guest_id'>;
  if (room.host_id === playerId) return 'player1';
  if (room.guest_id === playerId) return 'player2';
  throw new ArenaApiError('FORBIDDEN', 403);
}

async function enforceChatCooldown(
  supabase: SupabaseClient,
  roomId: string,
  playerId: string,
): Promise<void> {
  const { data: latest } = await supabase
    .from('arena_chat_messages')
    .select('created_at')
    .eq('room_id', roomId)
    .eq('sender_id', playerId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest) return;
  const elapsed = Date.now() - Date.parse((latest as { created_at: string }).created_at);
  if (elapsed < CHAT_COOLDOWN_MS) throw new ArenaApiError('CHAT_COOLDOWN', 429);
}

export async function handleSendChat(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const { roomId, messageId } = validateChatPayload(body);
  const senderRole = await resolveChatSenderRole(supabase, roomId, player.id);
  await enforceChatCooldown(supabase, roomId, player.id);

  const { data: inserted, error } = await supabase
    .from('arena_chat_messages')
    .insert({
      room_id: roomId,
      sender_id: player.id,
      sender_role: senderRole,
      message_id: messageId,
    })
    .select('*')
    .single();
  if (error || !inserted) throw new ArenaApiError(error?.message ?? 'CHAT_FAILED', 500);
  return jsonResponse({ chat: inserted, serverNow: new Date().toISOString() });
}
