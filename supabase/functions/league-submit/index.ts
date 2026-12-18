import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { processLeagueSubmit } from './logic.ts';
import { LeagueSubmitError, type LeagueSubmitRepo, type VerifiedRoomRow } from './types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-region, x-supabase-api-version',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) throw new LeagueSubmitError('SERVER_CONFIG_ERROR', 500);
  return createClient(url, serviceKey);
}

async function requireAuthUserId(req: Request, supabase: SupabaseClient): Promise<string> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new LeagueSubmitError('UNAUTHORIZED', 401);
  }
  const jwt = authHeader.slice(7).trim();
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  if (!jwt || jwt === anonKey) throw new LeagueSubmitError('UNAUTHORIZED', 401);
  const { data, error } = await supabase.auth.getUser(jwt);
  if (error || !data.user?.id) throw new LeagueSubmitError('UNAUTHORIZED', 401);
  return data.user.id;
}

function createRepo(supabase: SupabaseClient): LeagueSubmitRepo {
  return {
    async findRoomForVerification(roomId: string): Promise<VerifiedRoomRow | null> {
      const { data: room, error } = await supabase
        .from('arena_rooms')
        .select('id, status, stake_tier, winner, host_id, guest_id')
        .eq('id', roomId)
        .maybeSingle();
      if (error || !room) return null;
      const ids = [room.host_id, room.guest_id].filter((v): v is string => Boolean(v));
      const { data: players } = await supabase
        .from('arena_players')
        .select('id, auth_user_id')
        .in('id', ids);
      const map = new Map<string, string | null>();
      for (const p of players ?? []) map.set(p.id, p.auth_user_id ?? null);
      return {
        id: room.id,
        status: room.status,
        stake_tier: room.stake_tier,
        winner: room.winner,
        host_auth_user_id: room.host_id ? (map.get(room.host_id) ?? null) : null,
        guest_auth_user_id: room.guest_id ? (map.get(room.guest_id) ?? null) : null,
      };
    },
    async applyLeagueEvent(input) {
      const { data, error } = await supabase.rpc('league_apply_event_tx', {
        p_player_id: input.playerId,
        p_action_type: input.actionType,
        p_base_points: input.basePoints,
        p_client_event_id: input.clientEventId,
        p_expected_week_key: input.expectedWeekKey,
        p_room_id: input.roomId,
      });
      if (error || !data) throw new LeagueSubmitError(error?.message ?? 'RPC_FAILED', 500);
      return data as Record<string, unknown>;
    },
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405);
  try {
    const supabase = getAdminClient();
    const playerId = await requireAuthUserId(req, supabase);
    const body = (await req.json()) as Record<string, unknown>;
    const result = await processLeagueSubmit(createRepo(supabase), playerId, body);
    return jsonResponse(result, 200);
  } catch (err: unknown) {
    if (err instanceof LeagueSubmitError) {
      return jsonResponse({ error: err.code, message: err.message }, err.status);
    }
    const msg = err instanceof Error ? err.message : 'INTERNAL_ERROR';
    return jsonResponse({ error: 'INTERNAL_ERROR', message: msg }, 500);
  }
});
