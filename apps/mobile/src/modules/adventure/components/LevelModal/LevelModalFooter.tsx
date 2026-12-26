import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import { useLives } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { NoLivesView } from '../NoLivesView.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface LevelModalFooterProps {
  readonly level: AdventureLevel;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly readOnly?: boolean;
  readonly onClose: () => void;
  readonly onReviewRule?: () => void;
  readonly onStart?: (level: AdventureLevel) => void;
  readonly onOpenLounge?: () => void;
}

function ReadOnlyButton({
  onClose,
  onReviewRule,
}: {
  readonly onClose: () => void;
  readonly onReviewRule?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {onReviewRule && (
        <Button
          variant="text"
          color="primary"
          fullWidth
          onClick={() => {
            onClose();
            onReviewRule();
          }}
          data-testid="review-rule-button"
          sx={{ mt: 1.5, fontWeight: 800, textTransform: 'none' }}
        >
          {t('adventure.newRule.reviewBtn')}
        </Button>
      )}
      <Button
        variant="outlined"
        color="primary"
        fullWidth
        onClick={onClose}
        data-testid="close-readonly-dialog-button"
        sx={{ borderRadius: '50px', height: '48px', mt: onReviewRule ? 0.75 : 2, fontWeight: 700 }}
      >
        {t('common.close', 'Fermer')}
      </Button>
    </>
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
  const {
    level,
    lives: propLives,
    countdown: propCountdown,
    readOnly,
    onClose,
    onStart,
    onOpenLounge,
  } = props;
  const economyLives = useLives();

  if (readOnly) {
    return <ReadOnlyButton onClose={onClose} onReviewRule={props.onReviewRule} />;
  }

  const effectiveLives = propLives ?? economyLives.lives;
  const effectiveCountdown = propCountdown ?? economyLives.formattedCountdown;
  if (level.consumesLife && effectiveLives <= 0) {
    const handleOpenLounge = () => {
      onClose();
      if (onOpenLounge) onOpenLounge();
      else if (typeof window !== 'undefined') window.location.hash = '#/lounge';
    };
    return (
      <NoLivesView
        countdown={effectiveCountdown}
        onOpenLounge={handleOpenLounge}
        levelId={level.id}
      />
    );
  }

  return <PlayButton level={level} onStart={onStart} />;
}
