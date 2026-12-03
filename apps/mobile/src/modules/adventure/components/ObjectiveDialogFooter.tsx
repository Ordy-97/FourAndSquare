import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { useLives } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { NoLivesView } from './NoLivesView.js';

export interface ObjectiveDialogFooterProps {
  readonly level: AdventureLevel;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly onStart?: (level: AdventureLevel) => void;
  readonly readOnly?: boolean;
  readonly onClose?: () => void;
  readonly onOpenLounge?: () => void;
}

function ReadOnlyFooterButton({ onClose }: { readonly onClose?: () => void }): ReactNode {
  const { t } = useTranslation();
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

export function ObjectiveDialogFooter(props: ObjectiveDialogFooterProps): ReactNode {
  const {
    level,
    lives: propLives,
    countdown: propCountdown,
    onStart,
    readOnly,
    onClose,
    onOpenLounge,
  } = props;
  const { t } = useTranslation();
  const economyLives = useLives();

  if (readOnly) {
    return <ReadOnlyFooterButton onClose={onClose} />;
  }

  const effectiveLives = propLives ?? economyLives.lives;
  const effectiveCountdown = propCountdown ?? economyLives.formattedCountdown;
  if (level.consumesLife && effectiveLives <= 0) {
    const handleOpenLounge = () => {
      onClose?.();
      if (onOpenLounge) onOpenLounge();
      else if (typeof window !== 'undefined') window.location.hash = '#/lounge';
    };
    return <NoLivesView countdown={effectiveCountdown} onOpenLounge={handleOpenLounge} />;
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
