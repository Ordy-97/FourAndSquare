import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { ArenaApiError } from './http.ts';
import { CODE_ALPHABET, CODE_LENGTH, type PlayerRow } from './types.ts';

export function getAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !serviceKey) {
    throw new ArenaApiError('SERVER_CONFIG_ERROR', 500);
  }
  return createClient(url, serviceKey);
}

export async function hashToken(token: string): Promise<string> {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateRoomCode(): string {
  const buf = new Uint32Array(CODE_LENGTH);
  crypto.getRandomValues(buf);
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    const idx = (buf[i] ?? 0) % CODE_ALPHABET.length;
    code += CODE_ALPHABET.charAt(idx);
  }
  return code;
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function resolveAuthUserId(req: Request, supabase: SupabaseClient): Promise<string | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const jwt = authHeader.slice(7).trim();
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  if (!jwt || jwt === anonKey) return null;
  const { data } = await supabase.auth.getUser(jwt);
  return data.user?.id ?? null;
}

export async function requirePlayer(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<PlayerRow> {
  const headerToken = req.headers.get('x-arena-token');
  const bodyToken = typeof body.sessionToken === 'string' ? body.sessionToken : null;
  const rawToken = headerToken ?? bodyToken;

  if (rawToken && rawToken.length >= 16) {
    const tokenHash = await hashToken(rawToken);
    const { data } = await supabase
      .from('arena_players')
      .select(
        'id, auth_user_id, pseudo, avatar_seed, coins, xp, rank_points, welcome_chest_claimed',
      )
      .eq('session_token_hash', tokenHash)
      .maybeSingle();
    if (data) return data as PlayerRow;
  }

  const authUserId = await resolveAuthUserId(req, supabase);
  if (authUserId) {
    const { data } = await supabase
      .from('arena_players')
      .select(
        'id, auth_user_id, pseudo, avatar_seed, coins, xp, rank_points, welcome_chest_claimed',
      )
      .eq('auth_user_id', authUserId)
      .maybeSingle();
    if (data) return data as PlayerRow;
  }

  throw new ArenaApiError('UNAUTHORIZED', 401);
}

export async function tryResolveAuthUserId(
  req: Request,
  supabase: SupabaseClient,
): Promise<string | null> {
  return resolveAuthUserId(req, supabase);
}
