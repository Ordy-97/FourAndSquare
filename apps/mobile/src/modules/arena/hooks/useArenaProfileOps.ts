import { useAccountStore } from '../../account/index.js';
import { useEconomyStore } from '../../economy/index.js';
import type { ArenaPlayerProfile } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';

export const MIN_ARENA_PSEUDO_LENGTH = 2;
export const MAX_ARENA_PSEUDO_LENGTH = 20;

export function validateArenaPseudo(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < MIN_ARENA_PSEUDO_LENGTH || trimmed.length > MAX_ARENA_PSEUDO_LENGTH) {
    return null;
  }
  return trimmed;
}

export async function syncWalletStore(player: ArenaPlayerProfile): Promise<void> {
  await useEconomyStore.getState().syncArenaWallet(player.coins, player.xp);
}

export async function performRegister(pseudo: string, avatarSeed: string) {
  const eco = useEconomyStore.getState();
  const res = await resolveArenaTransport().registerProfile({
    pseudo,
    avatarSeed,
    localCoins: eco.coins,
    localXp: eco.xp,
    arenaUnlocked: eco.isArenaUnlocked,
  });
  const token = res.sessionToken ?? null;
  await updateArenaSession({
    sessionToken: token,
    playerId: res.player.id,
    pseudo: res.player.pseudo,
    avatarSeed: res.player.avatarSeed,
  });
  await syncWalletStore(res.player);
  return { player: res.player, token };
}

export async function performUpdateProfile(input: {
  readonly sessionToken: string;
  readonly pseudo: string;
  readonly avatarSeed?: string;
}): Promise<ArenaPlayerProfile> {
  const trimmed = validateArenaPseudo(input.pseudo);
  if (!trimmed) throw new Error('INVALID_PSEUDO');
  const eco = useEconomyStore.getState();
  const res = await resolveArenaTransport().syncWallet({
    sessionToken: input.sessionToken,
    localXp: eco.xp,
    arenaUnlocked: eco.isArenaUnlocked,
    pseudo: trimmed,
    avatarSeed: input.avatarSeed,
  });
  await updateArenaSession({
    pseudo: res.player.pseudo,
    avatarSeed: res.player.avatarSeed,
  });
  await syncWalletStore(res.player);
  return res.player;
}

export async function loadProfileSession(isOnline: boolean) {
  const local = await loadArenaSession();
  if (!local.sessionToken || !isOnline)
    return { token: local.sessionToken, player: null, activeRoom: null };
  const transport = resolveArenaTransport();
  const res = await transport.getProfile(local.sessionToken);
  const eco = useEconomyStore.getState();
  const hasAuth = Boolean(useAccountStore.getState().session);
  const needsAuthBackfill = hasAuth && !res.player.authUserId;
  const needsSync =
    (eco.isArenaUnlocked && !res.player.isArenaUnlocked) ||
    eco.xp > res.player.xp ||
    needsAuthBackfill;
  const latestPlayer = needsSync
    ? (
        await transport.syncWallet({
          sessionToken: local.sessionToken,
          localXp: eco.xp,
          arenaUnlocked: eco.isArenaUnlocked,
        })
      ).player
    : res.player;
  await syncWalletStore(latestPlayer);
  await updateArenaSession({
    pseudo: latestPlayer.pseudo,
    avatarSeed: latestPlayer.avatarSeed,
  });
  return { token: local.sessionToken, player: latestPlayer, activeRoom: res.activeRoom };
}

export async function handleProfileLoadError(
  err: unknown,
  setToken: (t: string | null) => void,
  setProfile: (p: ArenaPlayerProfile | null) => void,
  setErr: (c: string | null) => void,
) {
  const code = err instanceof Error ? err.message : 'PROFILE_LOAD_ERROR';
  if (code === 'UNAUTHORIZED') {
    await updateArenaSession({ sessionToken: null, playerId: null, activeRoomCode: null });
    setToken(null);
    setProfile(null);
  } else {
    setErr(code);
  }
}
