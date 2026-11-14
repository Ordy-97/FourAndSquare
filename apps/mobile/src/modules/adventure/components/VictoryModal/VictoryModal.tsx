import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { GameModal, StarRating, StreakBadge, type EarnedStars } from '@fourandsquare/ui';
import { VictoryHeader } from './VictoryHeader.js';
import { VictoryActions } from './VictoryActions.js';
import { VictoryRewards } from './VictoryRewards.js';
import { useVictoryConfetti } from './useVictoryConfetti.js';
import { useScrollToLevel } from '../../hooks/useScrollToLevel.js';
import { clearMapStoredScroll } from '../../services/mapScrollUtils.js';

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
  readonly isLastLevel?: boolean;
  readonly onViewProgress?: () => void;
  readonly nextLevelId?: string | null;
  readonly 'data-testid'?: string;
  readonly closeTestId?: string;
  readonly nextLevelTestId?: string;
  readonly replayTestId?: string;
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

function useVictoryModalHandlers(
  props: VictoryModalProps,
  scrollToLevel: (id?: string | null) => void,
) {
  const handleNext = () => {
    clearMapStoredScroll();
    if (props.nextLevelId) scrollToLevel(props.nextLevelId);
    if (props.onNextLevel) props.onNextLevel();
    else props.onContinue?.();
  };

  const handleViewProgress = () => {
    clearMapStoredScroll();
    if (props.onViewProgress) {
      props.onViewProgress();
    } else {
      props.onClose();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const banner = document.querySelector('[data-testid="coming-soon-banner"]');
          banner?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    }
  };

  const handleModalClose = (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') {
      props.onSkip?.();
      return;
    }
    clearMapStoredScroll();
    if (props.nextLevelId) scrollToLevel(props.nextLevelId);
    props.onClose();
  };

  return { handleNext, handleViewProgress, handleModalClose };
}

export function VictoryModal(props: VictoryModalProps): ReactNode {
  useVictoryConfetti(props.open);
  const { scrollToLevel } = useScrollToLevel(null);
  const earnedStars = resolveEarned(props.stars, props.starsEarned);
  const effectiveStreak = props.streak ?? props.winStreak ?? 0;
  const { handleNext, handleViewProgress, handleModalClose } = useVictoryModalHandlers(
    props,
    scrollToLevel,
  );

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
        onViewProgress={handleViewProgress}
        hasNextLevel={props.hasNextLevel}
        isLastLevel={props.isLastLevel}
        nextLevelTestId={props.nextLevelTestId}
        replayTestId={props.replayTestId}
      />
    </GameModal>
  );
}
