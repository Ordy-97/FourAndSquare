import { useEffect, type ReactNode } from 'react';
import { useAccountStore } from '../../account/index.js';
import { LeagueAccessCard } from '../../league/index.js';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { AppScreen, OfflineChip } from '../../../shared/ui/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { ArenaLockedView } from './ArenaLockedView.js';
import { ArenaScreenContent } from './ArenaScreenContent.js';
import { OnlineModeTabs } from './OnlineModeTabs.js';
import { useArenaScreenController } from './useArenaScreenController.js';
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

function ArenaScreenMainBody({
  c,
}: {
  readonly c: ReturnType<typeof useArenaScreenController>;
}): ReactNode {
  if (c.onlineMode === 'arena' && !c.economy.isArenaUnlocked) {
    return (
      <ArenaLockedView
        xp={c.economy.xp}
        requiredXp={c.economy.requiredArenaXp}
        onToggleDev={c.economy.toggleDevXp}
      />
    );
  }
  return (
    <ArenaScreenContent
      mode={c.onlineMode}
      isArenaUnlocked={c.economy.isArenaUnlocked}
      isOnline={c.isOnline}
      isInviteFlow={c.isInviteFlow}
      inviteError={c.inviteState.inviteError}
      invitePending={c.inviteState.invitePending}
      initialJoinCode={c.initialJoinCode}
      profileState={c.profileState}
      lobby={c.lobby}
      onResume={c.handleMatchReady}
      onPlayAdventure={c.onPlayAdventure}
    />
  );
}

export function ArenaScreen(): ReactNode {
  useTrackScreen('arena');
  const c = useArenaScreenController();
  const isWaiting = c.profileState.activeRoom?.status === 'waiting';
  useEffect(() => {
    if (c.economy.isArenaUnlocked && c.onlineMode === 'arena') {
      useAccountStore.getState().triggerReminder('arenaOpen');
    }
  }, [c.economy.isArenaUnlocked, c.onlineMode]);
  return (
    <AppScreen statusBarContent={!c.isOnline ? <OfflineChip /> : undefined}>
      <Box
        className={styles.arenaRoot}
        sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}
      >
        {!isWaiting && !c.inviteState.inviteError && !c.isInviteFlow && (
          <>
            <LeagueAccessCard />
            <OnlineModeTabs
              mode={c.onlineMode}
              isArenaUnlocked={c.economy.isArenaUnlocked}
              onChange={(m) => {
                c.inviteState.clearInviteError();
                c.setOnlineMode(m);
              }}
            />
          </>
        )}
        <ArenaScreenMainBody c={c} />
        {!c.isInviteFlow && <DevXpToggleButton onToggle={c.economy.toggleDevXp} />}
      </Box>
    </AppScreen>
  );
}
