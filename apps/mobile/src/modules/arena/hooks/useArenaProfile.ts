import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import {
  handleProfileLoadError,
  loadProfileSession,
  performRegister,
  performUpdateProfile,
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

function useUpdateProfileAction(
  sessionToken: string | null,
  setProfile: (p: ArenaPlayerProfile | null) => void,
) {
  return useCallback(
    async (pseudo: string, avatarSeed?: string): Promise<ArenaPlayerProfile> => {
      if (!sessionToken) throw new Error('UNAUTHORIZED');
      const updated = await performUpdateProfile({ sessionToken, pseudo, avatarSeed });
      setProfile(updated);
      return updated;
    },
    [sessionToken, setProfile],
  );
}

function useProfileState() {
  const [profile, setProfile] = useState<ArenaPlayerProfile | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<ArenaRoom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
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
  return {
    profile,
    setProfile,
    sessionToken,
    activeRoom,
    setActiveRoom,
    isLoading,
    isRegistering,
    setIsRegistering,
    errorCode,
    setters,
  };
}

export function useArenaProfile(isOnline: boolean) {
  const st = useProfileState();
  const syncWalletToStore = useCallback(
    async (p: ArenaPlayerProfile) => {
      st.setProfile(p);
      await syncWalletStore(p);
    },
    [st],
  );
  const refreshProfile = useRefreshAction(isOnline, st.setters);
  const registerProfile = useRegisterAction(st.setIsRegistering, st.setters);
  const updateProfile = useUpdateProfileAction(st.sessionToken, st.setProfile);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);
  return {
    profile: st.profile,
    sessionToken: st.sessionToken,
    activeRoom: st.activeRoom,
    setActiveRoom: st.setActiveRoom,
    isLoading: st.isLoading,
    isRegistering: st.isRegistering,
    errorCode: st.errorCode,
    refreshProfile,
    registerProfile,
    updateProfile,
    syncWalletToStore,
  };
}
