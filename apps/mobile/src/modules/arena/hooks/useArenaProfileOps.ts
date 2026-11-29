import { useEconomyStore } from '../../economy/index.js';
import type { ArenaPlayerProfile } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';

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

export async function loadProfileSession(isOnline: boolean) {
  const local = await loadArenaSession();
  if (!local.sessionToken || !isOnline)
    return { token: local.sessionToken, player: null, activeRoom: null };
  const res = await resolveArenaTransport().getProfile(local.sessionToken);
  await syncWalletStore(res.player);
  return { token: local.sessionToken, player: res.player, activeRoom: res.activeRoom };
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
