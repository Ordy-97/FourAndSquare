import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { AppScreen, OfflineChip, PlaceholderScreen } from '../../../shared/ui/index.js';
import { useEconomy } from '../../economy/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

interface ArenaViewProps {
  readonly xp: number;
  readonly requiredXp: number;
  readonly onToggleDev: () => void;
}

function LockedProgressExtra({ xp, requiredXp, onToggleDev }: ArenaViewProps): ReactNode {
  const { t } = useTranslation();
  const ratio = Math.min(100, Math.round((xp / requiredXp) * 100));
  return (
    <Box sx={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <LinearProgress variant="determinate" value={ratio} color="warning" />
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
          {t('arena.progressLabel', { currentXp: xp, requiredXp })}
        </Typography>
      </Box>
      {Boolean(import.meta.env.DEV) && (
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          startIcon={<TuneIcon />}
          onClick={onToggleDev}
        >
          {t('arena.toggleDevXp')}
        </Button>
      )}
    </Box>
  );
}

function UnlockedActionsExtra({ onToggleDev }: { readonly onToggleDev: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Button
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        startIcon={<PlayArrowIcon />}
      >
        {t('arena.findMatch')}
      </Button>
      {Boolean(import.meta.env.DEV) && (
        <Button
          variant="text"
          color="inherit"
          size="small"
          startIcon={<TuneIcon />}
          onClick={onToggleDev}
        >
          {t('arena.toggleDevXp')}
        </Button>
      )}
    </Box>
  );
}

function LockedArenaView({ xp, requiredXp, onToggleDev }: ArenaViewProps): ReactNode {
  const { t } = useTranslation();
  const badge = (
    <Chip
      icon={<LockOutlinedIcon />}
      label={`${xp} / ${requiredXp} ${t('common.xp')}`}
      color="warning"
      variant="outlined"
    />
  );
  return (
    <PlaceholderScreen
      icon={<LockOutlinedIcon sx={{ fontSize: 36 }} />}
      title={t('arena.lockedTitle')}
      subtitle={t('arena.lockedSubtitle', { requiredXp })}
      description={t('arena.lockedHint')}
      badge={badge}
      extra={<LockedProgressExtra xp={xp} requiredXp={requiredXp} onToggleDev={onToggleDev} />}
    />
  );
}

function UnlockedArenaView({
  xp,
  onToggleDev,
}: {
  readonly xp: number;
  readonly onToggleDev: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const badge = (
    <Chip
      icon={<LockOpenOutlinedIcon />}
      label={`${xp} ${t('common.xp')} • ${t('common.unlocked')}`}
      color="success"
      variant="outlined"
    />
  );
  return (
    <PlaceholderScreen
      icon={<ShieldOutlinedIcon sx={{ fontSize: 36 }} />}
      title={t('arena.unlockedTitle')}
      subtitle={t('arena.unlockedSubtitle')}
      badge={badge}
      extra={<UnlockedActionsExtra onToggleDev={onToggleDev} />}
    />
  );
}

export function ArenaScreen(): ReactNode {
  useTrackScreen('arena');
  const { xp, requiredArenaXp, isArenaUnlocked, toggleDevXp } = useEconomy();
  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      {!isArenaUnlocked ? (
        <LockedArenaView xp={xp} requiredXp={requiredArenaXp} onToggleDev={toggleDevXp} />
      ) : (
        <UnlockedArenaView xp={xp} onToggleDev={toggleDevXp} />
      )}
    </AppScreen>
  );
}
