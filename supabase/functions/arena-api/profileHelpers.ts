import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { ArenaApiError } from './http.ts';
import { ARENA_UNLOCK_XP, PLAYER_COLUMNS, WELCOME_CHEST_COINS, type PlayerRow } from './types.ts';

export function sanitizePseudo(raw: unknown): string {
  if (typeof raw !== 'string') throw new ArenaApiError('INVALID_PSEUDO', 400);
  const trimmed = raw.trim().slice(0, 20);
  if (trimmed.length < 2) throw new ArenaApiError('INVALID_PSEUDO', 400);
  return trimmed;
}

export function sanitizeAvatar(raw: unknown, fallback = 'p1'): string {
  return typeof raw === 'string' && raw.length > 0 ? raw : fallback;
}

export function parseNonNegInt(raw: unknown): number {
  return typeof raw === 'number' && raw > 0 ? Math.floor(raw) : 0;
}

export function parseRegistrationInput(body: Record<string, unknown>) {
  const pseudo = sanitizePseudo(body.pseudo);
  const avatarSeed = sanitizeAvatar(body.avatarSeed);
  const initialCoins = parseNonNegInt(body.localCoins) + WELCOME_CHEST_COINS;
  const localXp = parseNonNegInt(body.localXp);
  const isArenaUnlocked = Boolean(body.arenaUnlocked) || localXp >= ARENA_UNLOCK_XP;
  return { pseudo, avatarSeed, initialCoins, localXp, isArenaUnlocked };
}

export async function tryUpdateExistingAuthPlayer(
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

export async function createGuestPlayerWithChest(
  supabase: SupabaseClient,
  input: {
    readonly authUserId: string | null;
    readonly tokenHash: string;
    readonly pseudo: string;
    readonly avatarSeed: string;
    readonly initialCoins: number;
    readonly localXp: number;
    readonly isArenaUnlocked: boolean;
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
      is_arena_unlocked: input.isArenaUnlocked,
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
