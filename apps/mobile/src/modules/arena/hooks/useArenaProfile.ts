import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import {
  handleProfileLoadError,
  loadProfileSession,
  performRegister,
  syncWalletStore,
} from './useArenaProfileOps.js';

interface ProfileSetters {
  readonly setLoading: (b: boolean) => void;
  readonly setErr: (c: string | null) => void;
  readonly setToken: (t: string | null) => void;
  readonly setProfile: (p: ArenaPlayerProfile | null) => void;
  readonly setRoom: (r: ArenaRoom | null) => void;
}

function useRefreshAction(isOnline: boolean, s: ProfileSetters) {
  return useCallback(async () => {
    s.setLoading(true);
    s.setErr(null);
    try {
      const res = await loadProfileSession(isOnline);
      s.setToken(res.token);
      if (res.player) s.setProfile(res.player);
      s.setRoom(res.activeRoom);
    } catch (err) {
      await handleProfileLoadError(err, s.setToken, s.setProfile, s.setErr);
    } finally {
      s.setLoading(false);
    }
  }, [isOnline, s]);
}

function useRegisterAction(
  setRegistering: (b: boolean) => void,
  s: Omit<ProfileSetters, 'setRoom' | 'setLoading'>,
) {
  return useCallback(
    async (pseudo: string, avatarSeed: string) => {
      setRegistering(true);
      s.setErr(null);
      try {
        const { player, token } = await performRegister(pseudo, avatarSeed);
        s.setToken(token);
        s.setProfile(player);
        return player;
      } catch (err) {
        s.setErr(err instanceof Error ? err.message : 'REGISTER_FAILED');
        throw err;
      } finally {
        setRegistering(false);
      }
    },
    [s, setRegistering],
  );
}

export function useArenaProfile(isOnline: boolean) {
  const [profile, setProfile] = useState<ArenaPlayerProfile | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<ArenaRoom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const syncWalletToStore = useCallback(async (p: ArenaPlayerProfile) => {
    setProfile(p);
    await syncWalletStore(p);
  }, []);
  const setters = useMemo(
    () => ({
      setLoading: setIsLoading,
      setErr: setErrorCode,
      setToken: setSessionToken,
      setProfile,
      setRoom: setActiveRoom,
    }),
    [],
  );
  const refreshProfile = useRefreshAction(isOnline, setters);
  const registerProfile = useRegisterAction(setIsRegistering, setters);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);
  return {
    profile,
    sessionToken,
    activeRoom,
    setActiveRoom,
    isLoading,
    isRegistering,
    errorCode,
    refreshProfile,
    registerProfile,
    syncWalletToStore,
  };
}
