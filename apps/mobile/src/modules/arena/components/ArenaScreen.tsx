import { useCallback, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AppScreen, OfflineChip } from '../../../shared/ui/index.js';
import { useEconomy } from '../../economy/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { useArenaLobby } from '../hooks/useArenaLobby.js';
import { useArenaProfile } from '../hooks/useArenaProfile.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { ArenaLockedView } from './ArenaLockedView.js';
import { ArenaScreenContent } from './ArenaScreenContent.js';
import styles from './ArenaStyles.module.scss';

function DevXpToggleButton({ onToggle }: { readonly onToggle: () => Promise<void> }): ReactNode {
  const { t } = useTranslation();
  if (!import.meta.env.DEV) return null;
  return (
    <Button
      variant="text"
      color="inherit"
      size="small"
      startIcon={<TuneIcon />}
      onClick={() => void onToggle()}
    >
      {t('arena.toggleDevXp')}
    </Button>
  );
}

export function ArenaScreen(): ReactNode {
  useTrackScreen('arena');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialJoinCode = searchParams.get('join') ?? undefined;
  const { xp, requiredArenaXp, isArenaUnlocked, toggleDevXp } = useEconomy();
  const isOnline = useOnlineStatus();
  const profileState = useArenaProfile(isOnline);
  const handleMatchReady = useCallback(
    (code: string) => void navigate(`/arena/play/${code}`),
    [navigate],
  );
  const lobby = useArenaLobby({
    sessionToken: profileState.sessionToken,
    activeRoom: profileState.activeRoom,
    setActiveRoom: profileState.setActiveRoom,
    onPlayerUpdate: profileState.syncWalletToStore,
    onMatchReady: handleMatchReady,
  });
  const body = !isArenaUnlocked ? (
    <ArenaLockedView xp={xp} requiredXp={requiredArenaXp} onToggleDev={toggleDevXp} />
  ) : (
    <Box
      className={styles.arenaRoot}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}
    >
      <ArenaScreenContent
        isOnline={isOnline}
        initialJoinCode={initialJoinCode}
        profileState={profileState}
        lobby={lobby}
        onResume={handleMatchReady}
      />
      <DevXpToggleButton onToggle={toggleDevXp} />
    </Box>
  );
  return <AppScreen statusBarContent={!isOnline ? <OfflineChip /> : undefined}>{body}</AppScreen>;
}
