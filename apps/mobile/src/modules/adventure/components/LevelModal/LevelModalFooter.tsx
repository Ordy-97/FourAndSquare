import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import { useTranslation } from 'react-i18next';
import { useLives } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface LevelModalFooterProps {
  readonly level: AdventureLevel;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly readOnly?: boolean;
  readonly onClose: () => void;
  readonly onStart?: (level: AdventureLevel) => void;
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
        sx={{ borderRadius: '50px', height: '48px' }}
      >
        {t('adventure.drawer.freeLoungeButton')}
      </Button>
    </Box>
  );
}

function ReadOnlyButton({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="outlined"
      color="primary"
      fullWidth
      onClick={onClose}
      data-testid="close-readonly-dialog-button"
      sx={{ borderRadius: '50px', height: '48px', mt: 2, fontWeight: 700 }}
    >
      {t('common.close', 'Fermer')}
    </Button>
  );
}

function PlayButton({
  level,
  onStart,
}: {
  readonly level: AdventureLevel;
  readonly onStart?: (level: AdventureLevel) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      fullWidth
      onClick={() => {
        analyticsService.track({
          eventName: 'level_started',
          properties: { levelId: level.id, chapterId: level.chapterId },
        });
        onStart?.(level);
      }}
      data-testid="start-level-button"
      sx={{
        borderRadius: '50px',
        height: '48px',
        mt: 2,
        fontWeight: 700,
        fontSize: '1rem',
      }}
    >
      {t('adventure.drawer.playButton', 'JOUER')}
    </Button>
  );
}

export function LevelModalFooter(props: LevelModalFooterProps): ReactNode {
  const { level, lives: propLives, countdown: propCountdown, readOnly, onClose, onStart } = props;
  const economyLives = useLives();

  if (readOnly) {
    return <ReadOnlyButton onClose={onClose} />;
  }

  const effectiveLives = propLives ?? economyLives.lives;
  const effectiveCountdown = propCountdown ?? economyLives.formattedCountdown;
  if (level.consumesLife && effectiveLives <= 0) {
    return <NoLivesView countdown={effectiveCountdown} />;
  }

  return <PlayButton level={level} onStart={onStart} />;
}
