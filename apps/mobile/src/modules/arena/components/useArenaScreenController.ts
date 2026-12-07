import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { getPendingInviteRoom } from '../../../shared/invite/index.js';
import { useEconomy } from '../../economy/index.js';
import { useArenaLobby, type MatchReadyHandoff } from '../hooks/useArenaLobby.js';
import { useArenaProfile } from '../hooks/useArenaProfile.js';
import { useInviteAutoJoin } from '../hooks/useInviteAutoJoin.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import type { OnlineMode } from './OnlineModeTabs.js';

function useOnlineRouteParams() {
  const [searchParams] = useSearchParams();
  const pendingInvite = getPendingInviteRoom();
  const initialJoinCode = searchParams.get('join') ?? pendingInvite ?? undefined;
  const isInviteFlow = searchParams.get('invite') === '1' || Boolean(pendingInvite);
  const [onlineMode, setOnlineMode] = useState<OnlineMode>(() =>
    !isInviteFlow && searchParams.get('tab') === 'arena' ? 'arena' : 'friendly',
  );
  useEffect(() => {
    if (isInviteFlow) setOnlineMode('friendly');
    else if (searchParams.get('tab') === 'arena') setOnlineMode('arena');
  }, [isInviteFlow, searchParams]);
  return { onlineMode, setOnlineMode, initialJoinCode, isInviteFlow };
}

function useMatchNavigation(
  profileId: string | null | undefined,
  sessionToken: string | null,
  replace: boolean,
) {
  const navigate = useNavigate();
  return useCallback(
    (c: string, handoff?: MatchReadyHandoff) => {
      const state: MatchReadyHandoff | undefined = handoff
        ? {
            initialRoom: handoff.initialRoom,
            initialPlayerId: handoff.initialPlayerId ?? profileId ?? null,
            initialSessionToken: handoff.initialSessionToken ?? sessionToken,
          }
        : undefined;
      void navigate(`/arena/play/${c}`, { replace, state });
    },
    [navigate, profileId, replace, sessionToken],
  );
}

export function useArenaScreenController() {
  const navigate = useNavigate();
  const route = useOnlineRouteParams();
  const economy = useEconomy();
  const isOnline = useOnlineStatus();
  const profileState = useArenaProfile(isOnline);
  const handleMatchReady = useMatchNavigation(
    profileState.profile?.id,
    profileState.sessionToken,
    route.isInviteFlow,
  );
  const lobby = useArenaLobby({
    sessionToken: profileState.sessionToken,
    activeRoom: profileState.activeRoom,
    setActiveRoom: profileState.setActiveRoom,
    onPlayerUpdate: profileState.syncWalletToStore,
    onMatchReady: handleMatchReady,
  });
  const inviteState = useInviteAutoJoin({
    isInviteFlow: route.isInviteFlow,
    inviteCode: route.initialJoinCode,
    isOnline,
    profile: profileState.profile,
    activeRoom: profileState.activeRoom,
    joinRoom: lobby.joinRoom,
  });
  const isNewPlayer = Object.keys(economy.completedLevels).length === 0;
  const onPlayAdventure = () =>
    void navigate(isNewPlayer ? '/adventure/play/level-1' : '/', { replace: true });
  return {
    ...route,
    economy,
    isOnline,
    profileState,
    lobby,
    inviteState,
    handleMatchReady,
    onPlayAdventure,
  };
}
