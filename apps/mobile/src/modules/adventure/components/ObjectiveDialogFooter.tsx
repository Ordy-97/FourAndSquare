import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useTranslation } from 'react-i18next';
import { useLives } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';

export interface ObjectiveDialogFooterProps {
  readonly level: AdventureLevel;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly onStart?: (level: AdventureLevel) => void;
  readonly readOnly?: boolean;
  readonly onClose?: () => void;
}

function NoLivesView({ countdown }: { readonly countdown: string | null }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ mt: 2, textAlign: 'center' }} data-testid="no-lives-container">
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          color: 'error.main',
          mb: 0.5,
        }}
      >
        <FavoriteBorderIcon fontSize="small" />
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {t('adventure.drawer.noLives')}
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
        {t('adventure.drawer.nextLifeIn', { time: countdown ?? '--:--' })}
      </Typography>
      <Button
        disabled
        variant="outlined"
        color="inherit"
        fullWidth
        startIcon={<GroupsOutlinedIcon />}
        data-testid="free-lounge-button"
        sx={{ borderRadius: 2 }}
      >
        {t('adventure.drawer.freeLoungeButton')}
      </Button>
    </Box>
  );
}

export function ObjectiveDialogFooter(props: ObjectiveDialogFooterProps): ReactNode {
  const { level, lives: propLives, countdown: propCountdown, onStart, readOnly, onClose } = props;
  const { t } = useTranslation();
  const economyLives = useLives();

  if (readOnly) {
    return (
      <Button
        variant="outlined"
        color="primary"
        size="large"
        fullWidth
        onClick={onClose}
        data-testid="close-readonly-dialog-button"
        sx={{ mt: 2, py: 1.2, fontWeight: 700, borderRadius: 3 }}
      >
        {t('common.close', 'Fermer')}
      </Button>
    );
  }

  const effectiveLives = propLives ?? economyLives.lives;
  const effectiveCountdown = propCountdown ?? economyLives.formattedCountdown;
  const isOutOfLives = level.consumesLife && effectiveLives <= 0;

  if (isOutOfLives) {
    return <NoLivesView countdown={effectiveCountdown} />;
  }

  return (
    <Button
      variant="contained"
      color="primary"
      size="large"
      fullWidth
      startIcon={<PlayArrowIcon />}
      onClick={() => onStart?.(level)}
      data-testid="start-level-button"
      sx={{ mt: 2, py: 1.2, fontWeight: 800, fontSize: '1rem', borderRadius: 3 }}
    >
      {t('adventure.drawer.playButton')}
    </Button>
  );
}
