import { useCallback, useEffect, useState } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';

async function syncWalletStore(player: ArenaPlayerProfile): Promise<void> {
  await useEconomyStore.getState().syncArenaWallet(player.coins, player.xp);
}

async function performRegister(pseudo: string, avatarSeed: string) {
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

async function loadProfileSession(isOnline: boolean) {
  const local = await loadArenaSession();
  if (!local.sessionToken || !isOnline)
    return { token: local.sessionToken, player: null, activeRoom: null };
  const res = await resolveArenaTransport().getProfile(local.sessionToken);
  await syncWalletStore(res.player);
  return { token: local.sessionToken, player: res.player, activeRoom: res.activeRoom };
}

async function handleProfileLoadError(
  err: unknown,
  setSessionToken: (t: string | null) => void,
  setProfile: (p: ArenaPlayerProfile | null) => void,
  setErrorCode: (c: string | null) => void,
) {
  const code = err instanceof Error ? err.message : 'PROFILE_LOAD_ERROR';
  if (code === 'UNAUTHORIZED') {
    await updateArenaSession({ sessionToken: null, playerId: null, activeRoomCode: null });
    setSessionToken(null);
    setProfile(null);
  } else {
    setErrorCode(code);
  }
}

export function useArenaProfile(isOnline: boolean) {
  const [profile, setProfile] = useState<ArenaPlayerProfile | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<ArenaRoom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const syncWalletToStore = useCallback(async (player: ArenaPlayerProfile) => {
    setProfile(player);
    await syncWalletStore(player);
  }, []);

  const refreshProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorCode(null);
    try {
      const res = await loadProfileSession(isOnline);
      setSessionToken(res.token);
      if (res.player) setProfile(res.player);
      setActiveRoom(res.activeRoom);
    } catch (err) {
      await handleProfileLoadError(err, setSessionToken, setProfile, setErrorCode);
    } finally {
      setIsLoading(false);
    }
  }, [isOnline]);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const registerProfile = useCallback(async (pseudo: string, avatarSeed: string) => {
    setIsLoading(true);
    setErrorCode(null);
    try {
      const { player, token } = await performRegister(pseudo, avatarSeed);
      setSessionToken(token);
      setProfile(player);
      return player;
    } catch (err) {
      setErrorCode(err instanceof Error ? err.message : 'REGISTER_FAILED');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    profile,
    sessionToken,
    activeRoom,
    setActiveRoom,
    isLoading,
    errorCode,
    refreshProfile,
    registerProfile,
    syncWalletToStore,
  };
}
