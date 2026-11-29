import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import TuneIcon from '@mui/icons-material/Tune';
import { useTranslation } from 'react-i18next';
import { PlaceholderScreen } from '../../../shared/ui/index.js';

export interface ArenaLockedViewProps {
  readonly xp: number;
  readonly requiredXp: number;
  readonly onToggleDev: () => void;
}

function LockedProgressExtra({ xp, requiredXp, onToggleDev }: ArenaLockedViewProps): ReactNode {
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

export function ArenaLockedView({ xp, requiredXp, onToggleDev }: ArenaLockedViewProps): ReactNode {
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
