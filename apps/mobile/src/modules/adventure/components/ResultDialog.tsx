import type { ReactNode } from 'react';
import type { BonusId, StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import type { OnboardingAttemptMetrics } from '../hooks/useOnboardingMetrics.js';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';
import { VictoryModal } from './VictoryModal/index.js';
import type { VictorySanctuarySummary } from './VictoryModal/VictorySanctuaryCard.js';
import type { QuestId, VictoryChestSummary } from '../../rewards/index.js';
import type { VictoryRewardContext } from '../../economy/index.js';
import { DefeatModal } from './DefeatModal/index.js';

export interface ResultDialogProps {
  readonly levelId?: string;
  readonly resultId?: string;
  readonly lifeLost?: boolean;
  readonly victoryRewardContext?: VictoryRewardContext;
  readonly isRewardSequenceReady?: boolean;
  readonly turnCount?: number;
  readonly onboardingMetrics?: OnboardingAttemptMetrics;
  readonly open: boolean;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly starSlotsConfig?: StarSlotsConfig;
  readonly earnedSlots?: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly xpGained: number;
  readonly coinsGained: number;
  readonly stonesGained?: number;
  readonly sanctuarySummary?: VictorySanctuarySummary;
  readonly chestSummary?: VictoryChestSummary | null;
  readonly completedQuestIds?: readonly QuestId[];
  readonly onOpenRewards?: () => void;
  readonly defeatReason?: AdventureDefeatReason;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
  readonly consumesLife: boolean;
  readonly isTutorial?: boolean;
  readonly hasNextLevel?: boolean;
  readonly isLastLevel?: boolean;
  readonly nextLevelId?: string | null;
  readonly animatedStars?: number;
  readonly animatedXp?: number;
  readonly animatedCoins?: number;
  readonly winStreak?: number;
  readonly onSkip?: () => void;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
  readonly onViewProgress?: () => void;
  readonly onBackToMap?: () => void;
  readonly onClose?: () => void;
  readonly isShopUnlocked?: boolean;
  readonly onOpenShop?: () => void;
  readonly feedbackSlot?: ReactNode;
  readonly disableEscapeOrClose?: boolean;
}

function renderVictory(props: ResultDialogProps, close: () => void): ReactNode {
  return (
    <VictoryModal
      levelId={props.levelId}
      turnCount={props.turnCount}
      onboardingMetrics={props.onboardingMetrics}
      open={props.open}
      onClose={close}
      onNextLevel={props.onNextLevel ?? props.onContinue}
      onContinue={props.onContinue}
      onReplay={props.onReplay}
      onSkip={props.onSkip}
      onViewProgress={props.onViewProgress}
      isLastLevel={props.isLastLevel}
      stars={props.animatedStars ?? props.starsEarned}
      starsEarned={props.starsEarned}
      starSlotsConfig={props.starSlotsConfig}
      earnedSlots={props.earnedSlots}
      newlyEarnedSlots={props.newlyEarnedSlots}
      streak={props.winStreak}
      xpGained={props.animatedXp ?? props.xpGained}
      coinsGained={props.animatedCoins ?? props.coinsGained}
      baseCoinsGained={props.coinsGained}
      resultId={props.resultId}
      victoryRewardContext={props.victoryRewardContext}
      isRewardSequenceReady={props.isRewardSequenceReady}
      disableCoinsCountUp={props.animatedCoins !== undefined}
      stonesGained={props.stonesGained}
      sanctuarySummary={props.sanctuarySummary}
      chestSummary={props.chestSummary}
      completedQuestIds={props.completedQuestIds}
      onOpenRewards={props.onOpenRewards}
      bonusesOffered={props.bonusesOffered}
      hasNextLevel={props.hasNextLevel}
      nextLevelId={props.nextLevelId}
      feedbackSlot={props.feedbackSlot}
      disableEscapeOrClose={props.disableEscapeOrClose}
    />
  );
}

function renderDefeat(props: ResultDialogProps, close: () => void): ReactNode {
  return (
    <DefeatModal
      levelId={props.levelId}
      resultId={props.resultId}
      lifeLost={props.lifeLost}
      onboardingMetrics={props.onboardingMetrics}
      open={props.open}
      onClose={close}
      onRetry={props.onReplay}
      onBackToMap={props.onBackToMap ?? props.onContinue}
      onContinue={props.onContinue}
      onSkip={props.onSkip}
      reason={props.defeatReason}
      consumesLife={props.consumesLife}
      isTutorial={props.isTutorial}
      isShopUnlocked={props.isShopUnlocked}
      onOpenShop={props.onOpenShop}
      feedbackSlot={props.feedbackSlot}
    />
  );
}

export function ResultDialog(props: ResultDialogProps): ReactNode {
  const handleClose = props.onClose ?? props.onContinue;
  return props.isVictory ? renderVictory(props, handleClose) : renderDefeat(props, handleClose);
}
