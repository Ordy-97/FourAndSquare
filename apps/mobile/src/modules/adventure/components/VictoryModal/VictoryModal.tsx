import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { BonusId } from '@fourandsquare/game-core';
import { GameModal, StarRating, StreakBadge, type EarnedStars } from '@fourandsquare/ui';
import { VictoryHeader } from './VictoryHeader.js';
import { VictoryActions } from './VictoryActions.js';
import { VictoryRewards } from './VictoryRewards.js';
import { useVictoryConfetti } from './useVictoryConfetti.js';
import { useVictoryModalHandlers } from './useVictoryModalHandlers.js';
import { useScrollToLevel } from '../../hooks/useScrollToLevel.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface VictoryModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onNextLevel?: () => void;
  readonly onContinue?: () => void;
  readonly onReplay: () => void;
  readonly onSkip?: () => void;
  readonly levelId?: string;
  readonly turnCount?: number;
  readonly stars?: number;
  readonly starsEarned?: number;
  readonly streak?: number;
  readonly winStreak?: number;
  readonly xpGained?: number;
  readonly coinsGained?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly hasNextLevel?: boolean;
  readonly isLastLevel?: boolean;
  readonly onViewProgress?: () => void;
  readonly nextLevelId?: string | null;
  readonly 'data-testid'?: string;
  readonly closeTestId?: string;
  readonly nextLevelTestId?: string;
  readonly replayTestId?: string;
  readonly feedbackSlot?: ReactNode;
  readonly disableEscapeOrClose?: boolean;
}

function resolveEarned(stars?: number, earned?: number): EarnedStars {
  return Math.max(0, Math.min(3, stars ?? earned ?? 0)) as EarnedStars;
}

function VictoryBodyContent({
  earnedStars,
  xp,
  coins,
  bonusesOffered,
  streak,
}: {
  readonly earnedStars: EarnedStars;
  readonly xp?: number;
  readonly coins?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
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
      <VictoryRewards xp={xp} coins={coins} bonusesOffered={bonusesOffered} />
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

function useTrackVictory(
  open: boolean,
  levelId?: string,
  stars?: number,
  turnCount?: number,
): void {
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (open && levelId && trackedRef.current !== levelId) {
      trackedRef.current = levelId;
      analyticsService.track({
        eventName: 'level_completed',
        properties: { levelId, stars, turnCount },
      });
    } else if (!open) {
      trackedRef.current = null;
    }
  }, [open, levelId, stars, turnCount]);
}

export function VictoryModal(props: VictoryModalProps): ReactNode {
  useVictoryConfetti(props.open);
  const { scrollToLevel } = useScrollToLevel(null);
  const earnedStars = resolveEarned(props.stars, props.starsEarned);
  const finalStars = props.starsEarned ?? props.stars ?? 0;
  const effectiveStreak = props.streak ?? props.winStreak ?? 0;
  const { handleNext, handleReplay, handleViewProgress, handleModalClose } =
    useVictoryModalHandlers(props, scrollToLevel);

  useTrackVictory(props.open, props.levelId, finalStars, props.turnCount);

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
        bonusesOffered={props.bonusesOffered}
        streak={effectiveStreak}
      />
      {props.feedbackSlot ?? null}
      <VictoryActions
        onNext={handleNext}
        onReplay={handleReplay}
        onViewProgress={handleViewProgress}
        hasNextLevel={props.hasNextLevel}
        isLastLevel={props.isLastLevel}
        nextLevelTestId={props.nextLevelTestId}
        replayTestId={props.replayTestId}
      />
    </GameModal>
  );
}
