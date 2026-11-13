import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';
import { GameModal, StarRating, StreakBadge, type EarnedStars } from '@fourandsquare/ui';
import { VictoryActions } from './VictoryActions.js';
import { VictoryRewards } from './VictoryRewards.js';
import { useVictoryConfetti } from './useVictoryConfetti.js';

export interface VictoryModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onNextLevel?: () => void;
  readonly onContinue?: () => void;
  readonly onReplay: () => void;
  readonly onSkip?: () => void;
  readonly stars?: number;
  readonly starsEarned?: number;
  readonly streak?: number;
  readonly winStreak?: number;
  readonly xpGained?: number;
  readonly coinsGained?: number;
  readonly hasNextLevel?: boolean;
  readonly 'data-testid'?: string;
  readonly closeTestId?: string;
  readonly nextLevelTestId?: string;
  readonly replayTestId?: string;
}

const TROPHY_SX = {
  fontSize: 56,
  color: '#F5C518',
  animation: 'fasBounceIn 400ms ease forwards',
};

const CLOSE_BTN_SX = {
  position: 'absolute' as const,
  top: 12,
  right: 12,
  color: 'text.secondary',
  zIndex: 1,
};

function VictoryHeader({
  onClose,
  closeTestId,
}: {
  readonly onClose: () => void;
  readonly closeTestId?: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <IconButton
        size="small"
        onClick={onClose}
        aria-label={t('adventure.result.close', 'Fermer')}
        data-testid={closeTestId ?? 'result-close-button'}
        sx={CLOSE_BTN_SX}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, mb: 1 }}>
        <EmojiEventsIcon data-testid="victory-modal-trophy" sx={TROPHY_SX} />
      </Box>
      <Typography
        variant="h5"
        component="h2"
        data-testid="victory-modal-title"
        sx={{ fontWeight: 'bold', color: 'success.main', textAlign: 'center', mb: 1.5 }}
      >
        {t('adventure.result.victoryTitle', 'Victory!')}
      </Typography>
    </>
  );
}

function resolveEarned(stars?: number, earned?: number): EarnedStars {
  return Math.max(0, Math.min(3, stars ?? earned ?? 0)) as EarnedStars;
}

function VictoryBodyContent({
  earnedStars,
  xp,
  coins,
  streak,
}: {
  readonly earnedStars: EarnedStars;
  readonly xp?: number;
  readonly coins?: number;
  readonly streak: number;
}): ReactNode {
  return (
    <>
      <Box
        data-testid="result-stars-row"
        sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}
      >
        <StarRating earned={earnedStars} animate />
      </Box>
      <VictoryRewards xp={xp} coins={coins} />
      {streak > 0 ? (
        <Box
          data-testid="result-streak-chip"
          sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}
        >
          <StreakBadge count={streak} />
        </Box>
      ) : null}
    </>
  );
}

export function VictoryModal(props: VictoryModalProps): ReactNode {
  useVictoryConfetti(props.open);
  const earnedStars = resolveEarned(props.stars, props.starsEarned);
  const effectiveStreak = props.streak ?? props.winStreak ?? 0;
  const handleNext = () => (props.onNextLevel ? props.onNextLevel() : props.onContinue?.());
  const handleModalClose = (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') {
      props.onSkip?.();
      return;
    }
    props.onClose();
  };

  return (
    <GameModal
      open={props.open}
      onClose={handleModalClose}
      variant="victory"
      paperSx={{ position: 'relative' }}
      aria-labelledby="victory-modal-title"
      data-testid={props['data-testid'] ?? 'result-dialog'}
      onClick={props.onSkip}
    >
      <VictoryHeader onClose={props.onClose} closeTestId={props.closeTestId} />
      <VictoryBodyContent
        earnedStars={earnedStars}
        xp={props.xpGained}
        coins={props.coinsGained}
        streak={effectiveStreak}
      />
      <VictoryActions
        onNext={handleNext}
        onReplay={props.onReplay}
        hasNextLevel={props.hasNextLevel}
        nextLevelTestId={props.nextLevelTestId}
        replayTestId={props.replayTestId}
      />
    </GameModal>
  );
}
