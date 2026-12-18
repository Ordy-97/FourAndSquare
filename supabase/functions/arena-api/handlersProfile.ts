import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { generateSessionToken, hashToken, requirePlayer, tryResolveAuthUserId } from './auth.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import {
  createGuestPlayerWithChest,
  parseNonNegInt,
  parseRegistrationInput,
  sanitizeAvatar,
  tryUpdateExistingAuthPlayer,
} from './profileHelpers.ts';
import { ARENA_UNLOCK_XP, PLAYER_COLUMNS } from './types.ts';

export async function handleRegisterProfile(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const parsed = parseRegistrationInput(body);
  const authUserId = await tryResolveAuthUserId(req, supabase);
  const sessionToken = generateSessionToken();
  const tokenHash = await hashToken(sessionToken);

  if (authUserId) {
    const existing = await tryUpdateExistingAuthPlayer(supabase, authUserId, {
      pseudo: parsed.pseudo,
      avatarSeed: parsed.avatarSeed,
      tokenHash,
    });
    if (existing) {
      return jsonResponse({ player: existing, sessionToken, serverNow: new Date().toISOString() });
    }
  }

  const player = await createGuestPlayerWithChest(supabase, { authUserId, tokenHash, ...parsed });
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
  const isArenaUnlocked =
    player.is_arena_unlocked || Boolean(body.arenaUnlocked) || nextXp >= ARENA_UNLOCK_XP;
  const rawPseudo = typeof body.pseudo === 'string' ? body.pseudo.trim() : '';
  const pseudo = rawPseudo.length >= 2 ? rawPseudo.slice(0, 20) : player.pseudo;
  const avatarSeed = sanitizeAvatar(body.avatarSeed, player.avatar_seed);
  const authUserId = player.auth_user_id ?? (await tryResolveAuthUserId(req, supabase));

  const { data, error } = await supabase
    .from('arena_players')
    .update({
      xp: nextXp,
      is_arena_unlocked: isArenaUnlocked,
      pseudo,
      avatar_seed: avatarSeed,
      auth_user_id: authUserId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', player.id)
    .select(PLAYER_COLUMNS)
    .single();
  if (error || !data) throw new ArenaApiError(error?.message ?? 'SYNC_FAILED', 500);
  return jsonResponse({ player: data, serverNow: new Date().toISOString() });
}
