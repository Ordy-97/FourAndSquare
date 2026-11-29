import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { generateSessionToken, hashToken, requirePlayer, tryResolveAuthUserId } from './auth.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { WELCOME_CHEST_COINS, type PlayerRow } from './types.ts';

const PLAYER_COLUMNS =
  'id, auth_user_id, pseudo, avatar_seed, coins, xp, rank_points, welcome_chest_claimed';

function sanitizePseudo(raw: unknown): string {
  if (typeof raw !== 'string') throw new ArenaApiError('INVALID_PSEUDO', 400);
  const trimmed = raw.trim().slice(0, 20);
  if (trimmed.length < 2) throw new ArenaApiError('INVALID_PSEUDO', 400);
  return trimmed;
}

function sanitizeAvatar(raw: unknown, fallback = 'p1'): string {
  return typeof raw === 'string' && raw.length > 0 ? raw : fallback;
}

function parseNonNegInt(raw: unknown): number {
  return typeof raw === 'number' && raw > 0 ? Math.floor(raw) : 0;
}

async function tryUpdateExistingAuthPlayer(
  supabase: SupabaseClient,
  authUserId: string,
  updates: { readonly pseudo: string; readonly avatarSeed: string; readonly tokenHash: string },
): Promise<PlayerRow | null> {
  const { data: existing } = await supabase
    .from('arena_players')
    .select(PLAYER_COLUMNS)
    .eq('auth_user_id', authUserId)
    .maybeSingle();
  if (!existing) return null;

  const { data: updated, error } = await supabase
    .from('arena_players')
    .update({
      pseudo: updates.pseudo,
      avatar_seed: updates.avatarSeed,
      session_token_hash: updates.tokenHash,
    })
    .eq('id', (existing as PlayerRow).id)
    .select(PLAYER_COLUMNS)
    .single();
  if (error || !updated) throw new ArenaApiError(error?.message ?? 'UPDATE_FAILED', 500);
  return updated as PlayerRow;
}

async function createGuestPlayerWithChest(
  supabase: SupabaseClient,
  input: {
    readonly authUserId: string | null;
    readonly tokenHash: string;
    readonly pseudo: string;
    readonly avatarSeed: string;
    readonly initialCoins: number;
    readonly localXp: number;
  },
): Promise<PlayerRow> {
  const { data: created, error } = await supabase
    .from('arena_players')
    .insert({
      auth_user_id: input.authUserId,
      session_token_hash: input.tokenHash,
      pseudo: input.pseudo,
      avatar_seed: input.avatarSeed,
      coins: input.initialCoins,
      xp: input.localXp,
      welcome_chest_claimed: true,
    })
    .select(PLAYER_COLUMNS)
    .single();
  if (error || !created) throw new ArenaApiError(error?.message ?? 'REGISTER_FAILED', 500);

  await supabase.from('arena_ledger').insert({
    player_id: (created as PlayerRow).id,
    entry_type: 'welcome_chest',
    coins_delta: input.initialCoins,
    xp_delta: input.localXp,
    balance_after: input.initialCoins,
  });
  return created as PlayerRow;
}

export async function handleRegisterProfile(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const pseudo = sanitizePseudo(body.pseudo);
  const avatarSeed = sanitizeAvatar(body.avatarSeed);
  const initialCoins = parseNonNegInt(body.localCoins) + WELCOME_CHEST_COINS;
  const localXp = parseNonNegInt(body.localXp);
  const authUserId = await tryResolveAuthUserId(req, supabase);
  const sessionToken = generateSessionToken();
  const tokenHash = await hashToken(sessionToken);

  if (authUserId) {
    const existing = await tryUpdateExistingAuthPlayer(supabase, authUserId, {
      pseudo,
      avatarSeed,
      tokenHash,
    });
    if (existing) {
      return jsonResponse({ player: existing, sessionToken, serverNow: new Date().toISOString() });
    }
  }

  const player = await createGuestPlayerWithChest(supabase, {
    authUserId,
    tokenHash,
    pseudo,
    avatarSeed,
    initialCoins,
    localXp,
  });
  return jsonResponse({ player, sessionToken, serverNow: new Date().toISOString() });
}

export async function handleGetProfile(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const { data: activeRoom } = await supabase
    .from('arena_rooms')
    .select('*')
    .or(`host_id.eq.${player.id},guest_id.eq.${player.id}`)
    .in('status', ['waiting', 'ready', 'playing'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return jsonResponse({
    player,
    activeRoom: activeRoom ?? null,
    serverNow: new Date().toISOString(),
  });
}

export async function handleSyncWallet(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const nextXp = Math.max(player.xp, parseNonNegInt(body.localXp));
  const rawPseudo = typeof body.pseudo === 'string' ? body.pseudo.trim() : '';
  const pseudo = rawPseudo.length >= 2 ? rawPseudo.slice(0, 20) : player.pseudo;
  const avatarSeed = sanitizeAvatar(body.avatarSeed, player.avatar_seed);

  const { data, error } = await supabase
    .from('arena_players')
    .update({ xp: nextXp, pseudo, avatar_seed: avatarSeed, updated_at: new Date().toISOString() })
    .eq('id', player.id)
    .select(PLAYER_COLUMNS)
    .single();
  if (error || !data) throw new ArenaApiError(error?.message ?? 'SYNC_FAILED', 500);
  return jsonResponse({ player: data, serverNow: new Date().toISOString() });
}
