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
  const { t } = useTranslation();
  const economyLives = useLives();
  if (props.readOnly) return <ReadOnlyFooterButton onClose={props.onClose} />;

  const effectiveLives = props.lives ?? economyLives.lives;
  const effectiveCountdown = props.countdown ?? economyLives.formattedCountdown;
  if (props.level.consumesLife && effectiveLives <= 0) {
    const handleOpenLounge = () => {
      props.onClose?.();
      if (props.onOpenLounge) props.onOpenLounge();
      else if (typeof window !== 'undefined') window.location.hash = '#/lounge';
    };
    return (
      <NoLivesView
        countdown={effectiveCountdown}
        onOpenLounge={handleOpenLounge}
        levelId={props.level.id}
      />
    );
  }
  return (
    <Button
      variant="contained"
      color="primary"
      size="large"
      fullWidth
      startIcon={<PlayArrowIcon />}
      onClick={() => props.onStart?.(props.level)}
      data-testid="start-level-button"
      sx={{ mt: 2, py: 1.2, fontWeight: 800, fontSize: '1rem', borderRadius: 3 }}
    >
      {t('adventure.drawer.playButton')}
    </Button>
  );
}
