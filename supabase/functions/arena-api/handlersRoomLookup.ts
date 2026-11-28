import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { requirePlayer } from './auth.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import type { RoomRow } from './types.ts';

export function normalizeCode(raw: unknown): string {
  if (typeof raw !== 'string') throw new ArenaApiError('INVALID_CODE', 400);
  const clean = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z2-9]{4}$/.test(clean)) throw new ArenaApiError('INVALID_CODE', 400);
  return clean;
}

export async function handlePreviewRoom(
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const code = normalizeCode(body.code);
  const { data, error } = await supabase
    .from('arena_rooms')
    .select(
      'code, status, stake_tier, stake_amount, pot_amount, grid_size, turn_seconds, target_score, host_pseudo, host_avatar',
    )
    .eq('code', code)
    .maybeSingle();
  if (error) throw new ArenaApiError(error.message, 500);
  if (!data) throw new ArenaApiError('ROOM_NOT_FOUND', 404);
  return jsonResponse({ preview: data, serverNow: new Date().toISOString() });
}

export async function handleGetRoom(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const code = normalizeCode(body.code);
  const { data: room, error } = await supabase
    .from('arena_rooms')
    .select('*')
    .eq('code', code)
    .maybeSingle();
  if (error) throw new ArenaApiError(error.message, 500);
  if (!room) throw new ArenaApiError('ROOM_NOT_FOUND', 404);
  const { data: chat } = await supabase
    .from('arena_chat_messages')
    .select('*')
    .eq('room_id', (room as RoomRow).id)
    .order('created_at', { ascending: false })
    .limit(10);
  return jsonResponse({
    room: room as RoomRow,
    player,
    recentChat: chat ?? [],
    serverNow: new Date().toISOString(),
  });
}
