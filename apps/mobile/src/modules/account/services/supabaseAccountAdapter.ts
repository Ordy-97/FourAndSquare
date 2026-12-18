import { Browser } from '@capacitor/browser';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../../../services/supabaseClient.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { cloudSaveRowSchema } from '../model/schema.js';
import type { AccountSessionSnapshot, CloudSaveRecord } from '../model/types.js';
import type {
  AccountPort,
  CloudSaveUpsertInput,
  GoogleLinkOutcome,
  PlayerProfileUpsert,
} from './accountPort.js';

function mapUserToSnapshot(user: User | null | undefined): AccountSessionSnapshot | null {
  if (!user) return null;
  const identities = user.identities ?? [];
  const hasGoogle = identities.some((id) => id.provider === 'google');
  const isAnon = Boolean(user.is_anonymous) && !hasGoogle;
  return {
    userId: user.id,
    isAnonymous: isAnon,
    linkedProvider: hasGoogle ? 'google' : null,
    email: typeof user.email === 'string' && user.email.length > 0 ? user.email : null,
  };
}

function mapSession(session: Session | null): AccountSessionSnapshot | null {
  return mapUserToSnapshot(session?.user);
}

function classifyOAuthError(message: string): GoogleLinkOutcome {
  const lower = message.toLowerCase();
  if (lower.includes('already') || lower.includes('exists') || lower.includes('identity')) {
    return { ok: false, reason: 'already_linked_elsewhere', message };
  }
  if (lower.includes('cancel') || lower.includes('closed')) {
    return { ok: false, reason: 'cancelled', message };
  }
  return { ok: false, reason: 'error', message };
}

async function openOAuthInCustomTabIfNative(url?: string | null): Promise<boolean> {
  if (!isNativePlatform() || !url) return false;
  await Browser.open({ url, presentationStyle: 'popover' });
  return true;
}

export const supabaseAccountAdapter: AccountPort = {
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return mapSession(data.session);
  },

  async signInAnonymously() {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) return null;
    return mapSession(data.session) ?? mapUserToSnapshot(data.user);
  },

  async linkGoogle(redirectTo: string) {
    const native = isNativePlatform();
    const { data, error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: native },
    });
    if (error) return classifyOAuthError(error.message);
    await openOAuthInCustomTabIfNative(data?.url);
    return { ok: true, redirected: Boolean(data?.url), session: null };
  },

  async signInWithGoogle(redirectTo: string) {
    const native = isNativePlatform();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: native },
    });
    if (error) return classifyOAuthError(error.message);
    await openOAuthInCustomTabIfNative(data?.url);
    return { ok: true, redirected: Boolean(data?.url), session: null };
  },

  async signOut() {
    await supabase.auth.signOut();
  },

  async upsertPlayerProfile(profile: PlayerProfileUpsert) {
    await supabase.from('players').upsert(
      {
        id: profile.id,
        pseudo: profile.pseudo,
        avatar_seed: profile.avatarSeed,
        equipped_cosmetics: profile.equippedCosmetics,
        linked_provider: profile.linkedProvider,
        app_version: profile.appVersion,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );
  },

  async fetchCloudSave(playerId: string): Promise<CloudSaveRecord | null> {
    const { data, error } = await supabase
      .from('player_saves')
      .select('player_id, version, payload, summary, device_id, updated_at')
      .eq('player_id', playerId)
      .maybeSingle();
    if (error || !data) return null;
    const parsed = cloudSaveRowSchema.safeParse(data);
    if (!parsed.success) return null;
    return {
      playerId: parsed.data.player_id,
      version: parsed.data.version,
      payload: parsed.data.payload,
      summary: parsed.data.summary,
      deviceId: parsed.data.device_id,
      updatedAt: parsed.data.updated_at,
    };
  },

  async upsertCloudSave(input: CloudSaveUpsertInput): Promise<string | null> {
    const nowIso = new Date().toISOString();
    const { error } = await supabase.from('player_saves').upsert(
      {
        player_id: input.playerId,
        version: input.version,
        payload: input.payload,
        summary: input.summary,
        device_id: input.deviceId,
        updated_at: nowIso,
      },
      { onConflict: 'player_id' },
    );
    return error ? null : nowIso;
  },
};
