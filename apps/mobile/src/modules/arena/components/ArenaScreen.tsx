import { useCallback, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AppScreen, OfflineChip } from '../../../shared/ui/index.js';
import { useEconomy } from '../../economy/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { useArenaLobby } from '../hooks/useArenaLobby.js';
import { useArenaProfile } from '../hooks/useArenaProfile.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { ArenaHubView } from './ArenaHubView.js';
import { ArenaLockedView } from './ArenaLockedView.js';
import { ArenaProfileGate } from './ArenaProfileGate.js';
import { ArenaWaitingLobby } from './ArenaWaitingLobby.js';

function UnlockedScreenContent({
  isOnline,
  initialJoinCode,
  profileState,
  lobby,
  onResume,
}: {
  readonly isOnline: boolean;
  readonly initialJoinCode?: string;
  readonly profileState: ReturnType<typeof useArenaProfile>;
  readonly lobby: ReturnType<typeof useArenaLobby>;
  readonly onResume: (code: string) => void;
}): ReactNode {
  if (profileState.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!profileState.profile) {
    return (
      <ArenaProfileGate
        busy={profileState.isLoading}
        isOnline={isOnline}
        errorCode={profileState.errorCode}
        onSubmit={async (pseudo, avatarSeed) => {
          await profileState.registerProfile(pseudo, avatarSeed);
        }}
      />
    );
  }
  if (profileState.activeRoom?.status === 'waiting') {
    return (
      <ArenaWaitingLobby
        room={profileState.activeRoom}
        busy={lobby.busy}
        onCancel={lobby.cancelRoom}
      />
    );
  }
  return (
    <ArenaHubView
      profile={profileState.profile}
      activeRoom={profileState.activeRoom}
      initialJoinCode={initialJoinCode}
      busy={lobby.busy}
      isOnline={isOnline}
      preview={lobby.preview}
      errorCode={lobby.errorCode}
      onCreateRoom={async (input) => {
        await lobby.createRoom(input);
      }}
      onLookupRoom={lobby.lookupRoom}
      onJoinRoom={async (code) => {
        await lobby.joinRoom(code);
      }}
      onClearPreview={lobby.clearPreview}
      onResumeMatch={onResume}
    />
  );
}

export function ArenaScreen(): ReactNode {
  useTrackScreen('arena');
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialJoinCode = searchParams.get('join') ?? undefined;
  const { xp, requiredArenaXp, isArenaUnlocked, toggleDevXp } = useEconomy();
  const isOnline = useOnlineStatus();
  const profileState = useArenaProfile(isOnline);

  const handleMatchReady = useCallback(
    (code: string) => {
      void navigate(`/arena/play/${code}`);
    },
    [navigate],
  );

  const lobby = useArenaLobby({
    sessionToken: profileState.sessionToken,
    activeRoom: profileState.activeRoom,
    setActiveRoom: profileState.setActiveRoom,
    onPlayerUpdate: profileState.syncWalletToStore,
    onMatchReady: handleMatchReady,
  });

  return (
    <AppScreen statusBarContent={!isOnline ? <OfflineChip /> : undefined}>
      {!isArenaUnlocked ? (
        <ArenaLockedView xp={xp} requiredXp={requiredArenaXp} onToggleDev={toggleDevXp} />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <UnlockedScreenContent
            isOnline={isOnline}
            initialJoinCode={initialJoinCode}
            profileState={profileState}
            lobby={lobby}
            onResume={handleMatchReady}
          />
          {Boolean(import.meta.env.DEV) && (
            <Button
              variant="text"
              color="inherit"
              size="small"
              startIcon={<TuneIcon />}
              onClick={() => void toggleDevXp()}
            >
              {t('arena.toggleDevXp')}
            </Button>
          )}
        </Box>
      )}
    </AppScreen>
  );
}
