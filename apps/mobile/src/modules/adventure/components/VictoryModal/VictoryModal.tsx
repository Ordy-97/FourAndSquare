import { useEffect, useRef, type ReactNode } from 'react';
import type { BonusId, StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import { GameModal, type EarnedStars } from '@fourandsquare/ui';
import { VictoryHeader } from './VictoryHeader.js';
import { VictoryActions } from './VictoryActions.js';
import { VictoryBodyContent } from './VictoryBodyContent.js';
import type { VictorySanctuarySummary } from './VictorySanctuaryCard.js';
import { useVictoryConfetti } from './useVictoryConfetti.js';
import { useVictoryModalHandlers } from './useVictoryModalHandlers.js';
import { useScrollToLevel } from '../../hooks/useScrollToLevel.js';
import type { OnboardingAttemptMetrics } from '../../hooks/useOnboardingMetrics.js';
import { analyticsService } from '../../../../services/analyticsService.js';
import {
  VictoryQuestToast,
  type QuestId,
  type VictoryChestSummary,
} from '../../../rewards/index.js';
import type { VictoryRewardContext } from '../../../economy/index.js';

export interface VictoryModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onNextLevel?: () => void;
  readonly onContinue?: () => void;
  readonly onReplay: () => void;
  readonly onSkip?: () => void;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly victoryRewardContext?: VictoryRewardContext;
  readonly isRewardSequenceReady?: boolean;
  readonly baseCoinsGained?: number;
  readonly turnCount?: number;
  readonly onboardingMetrics?: OnboardingAttemptMetrics;
  readonly stars?: number;
  readonly starsEarned?: number;
  readonly starSlotsConfig?: StarSlotsConfig;
  readonly earnedSlots?: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly streak?: number;
  readonly winStreak?: number;
  readonly xpGained?: number;
  readonly coinsGained?: number;
  readonly stonesGained?: number;
  readonly sanctuarySummary?: VictorySanctuarySummary;
  readonly chestSummary?: VictoryChestSummary | null;
  readonly completedQuestIds?: readonly QuestId[];
  readonly onOpenRewards?: () => void;
  readonly disableCoinsCountUp?: boolean;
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

function useTrackVictory(params: {
  readonly open: boolean;
  readonly levelId?: string;
  readonly stars?: number;
  readonly turnCount?: number;
  readonly onboardingMetrics?: OnboardingAttemptMetrics;
}): void {
  const { open, levelId, stars, turnCount, onboardingMetrics } = params;
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (open && levelId && trackedRef.current !== levelId) {
      trackedRef.current = levelId;
      analyticsService.track({
        eventName: 'level_completed',
        properties: onboardingMetrics
          ? { levelId, stars, turnCount, ...onboardingMetrics }
          : { levelId, stars, turnCount },
      });
    } else if (!open) {
      trackedRef.current = null;
    }
  }, [open, levelId, stars, turnCount, onboardingMetrics]);
}

function VictoryTracking(props: VictoryModalProps): null {
  useVictoryConfetti(props.open);
  useTrackVictory({
    open: props.open,
    levelId: props.levelId,
    stars: props.starsEarned ?? props.stars ?? 0,
    turnCount: props.turnCount,
    onboardingMetrics: props.onboardingMetrics,
  });
  return null;
}

function toBodyProps(p: VictoryModalProps, earnedStars: EarnedStars) {
  return {
    earnedStars,
    starSlotsConfig: p.starSlotsConfig,
    earnedSlots: p.earnedSlots,
    newlyEarnedSlots: p.newlyEarnedSlots,
    xp: p.xpGained,
    coins: p.coinsGained,
    baseCoins: p.baseCoinsGained,
    stonesGained: p.stonesGained,
    sanctuarySummary: p.sanctuarySummary,
    chestSummary: p.chestSummary,
    onOpenRewards: p.onOpenRewards,
    disableCoinsCountUp: p.disableCoinsCountUp,
    levelId: p.levelId,
    resultId: p.resultId,
    victoryRewardContext: p.victoryRewardContext,
    isRewardSequenceReady: p.isRewardSequenceReady,
    bonusesOffered: p.bonusesOffered,
    streak: p.streak ?? p.winStreak ?? 0,
  };
}

function VictoryModalBody(
  props: VictoryModalProps & {
    readonly earnedStars: EarnedStars;
    readonly handlers: ReturnType<typeof useVictoryModalHandlers>;
  },
): ReactNode {
  return (
    <>
      <VictoryTracking {...props} />
      <VictoryHeader onClose={props.onClose} closeTestId={props.closeTestId} />
      <VictoryBodyContent {...toBodyProps(props, props.earnedStars)} />
      {props.feedbackSlot ?? null}
      <VictoryActions
        onNext={props.handlers.handleNext}
        onReplay={props.handlers.handleReplay}
        onViewProgress={props.handlers.handleViewProgress}
        hasNextLevel={props.hasNextLevel}
        isLastLevel={props.isLastLevel}
        nextLevelTestId={props.nextLevelTestId}
        replayTestId={props.replayTestId}
      />
    </>
  );
}

export function VictoryModal(props: VictoryModalProps): ReactNode {
  const { scrollToLevel } = useScrollToLevel(null);
  const earnedStars = resolveEarned(props.stars, props.starsEarned);
  const handlers = useVictoryModalHandlers(props, scrollToLevel);

  return (
    <GameModal
      open={props.open}
      onClose={handlers.handleModalClose}
      variant="victory"
      paperSx={{ position: 'relative', p: '18px 18px' }}
      aria-labelledby="victory-modal-title"
      data-testid={props['data-testid'] ?? 'result-dialog'}
      onClick={props.onSkip}
    >
      <VictoryModalBody {...props} earnedStars={earnedStars} handlers={handlers} />
      {props.open ? <VictoryQuestToast questIds={props.completedQuestIds} /> : null}
    </GameModal>
  );
}
