import { useEffect, type ReactNode } from 'react';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { extractResultStats, resolveBonusesOffered } from './PlayResultFeedback.js';
import type { VictorySanctuarySummary } from './VictoryModal/VictorySanctuaryCard.js';
import type { QuestId, VictoryChestSummary } from '../../rewards/index.js';

export const NON_DIALOG_PHASES = new Set([
  'illuminate',
  'idle',
  'flight',
  'build',
  'pawn',
  'objective',
  'done',
]);

export function usePostResultExitEffect(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  phase: string,
  isSheetOpen: boolean,
  onExit: () => void,
): void {
  useEffect(() => {
    const isPostResult =
      phase === 'flight' ||
      phase === 'build' ||
      phase === 'pawn' ||
      phase === 'objective' ||
      phase === 'done';
    if (!isSheetOpen && isPostResult && loop.playResult) {
      if (loop.showArenaUnlock) loop.dismissResultDialog();
      else if (!loop.isResultDismissed) onExit();
    }
  }, [phase, isSheetOpen, loop, onExit]);
}

export function usePlayResultDialogHandlers(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  sequence: ReturnType<typeof useResultSequence>,
  onExit: () => void,
  feedback: { readonly isSheetOpen: boolean; readonly dismissIfIgnored: () => void },
) {
  const handleNext = () => {
    if (feedback.isSheetOpen) return;
    feedback.dismissIfIgnored();
    sequence.handleContinue();
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };
  const handleReplay = () => {
    if (feedback.isSheetOpen) return;
    feedback.dismissIfIgnored();
    sequence.reset();
    loop.handleReplay();
  };
  const handleClose = () => {
    if (feedback.isSheetOpen) return;
    feedback.dismissIfIgnored();
    sequence.reset();
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };

  usePostResultExitEffect(loop, sequence.phase, feedback.isSheetOpen, onExit);
  return {
    onContinue: handleNext,
    onReplay: handleReplay,
    onNextLevel: handleNext,
    onClose: handleClose,
    onBackToMap: handleClose,
  };
}

export function useResultModalAudioLifecycle(isDialogOpen: boolean, isVictory: boolean): void {
  useEffect(() => {
    const audio = getBoardAudio();
    if (!isDialogOpen) return;
    audio.stop?.('win');
    if (!isVictory && useSettingsStore.getState().soundEnabled) {
      audio.stop?.('lose');
      audio.play('lose');
    }
    return () => {
      audio.stop?.('victoryModal');
      audio.stop?.('star');
      audio.stop?.('lose');
      audio.stop?.('win');
    };
  }, [isDialogOpen, isVictory]);
}

function buildAdProps(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  level: AdventureLevel,
  phase: string,
) {
  const playRes = loop.playResult;
  const victoryRewardContext = playRes?.isVictory
    ? {
        level: { pacing: level.pacing },
        stars: playRes.starsEarned,
        isFirstClear: playRes.isFirstWin,
        coinsEarned: playRes.coinsGained,
      }
    : undefined;
  return {
    resultId: playRes?.attemptId ?? loop.attemptId,
    lifeLost: Boolean(playRes?.lifeLost),
    victoryRewardContext,
    isRewardSequenceReady: phase === 'ready',
  };
}

export function buildResultDialogProps(
  props: {
    readonly loop: ReturnType<typeof useAdventurePlayLoop>;
    readonly level: AdventureLevel;
    readonly sequence: ReturnType<typeof useResultSequence>;
  },
  handlers: ReturnType<typeof usePlayResultDialogHandlers>,
  extra: {
    readonly onOpenShop: () => void;
    readonly isShopUnlocked: boolean;
    readonly feedbackSlot: ReactNode;
    readonly disableEscapeOrClose: boolean;
    readonly sanctuarySummary?: VictorySanctuarySummary;
    readonly chestSummary?: VictoryChestSummary | null;
    readonly completedQuestIds?: readonly QuestId[];
    readonly onOpenRewards?: () => void;
  },
) {
  const { loop, level, sequence } = props;
  const nextNum = level.number < 72 ? level.number + 1 : null;
  return {
    levelId: level.id,
    ...buildAdProps(loop, level, sequence.phase),
    onboardingMetrics: loop.onboardingMetrics,
    ...extractResultStats(loop.playResult),
    starSlotsConfig: level.config.starSlots,
    bonusesOffered: resolveBonusesOffered(level),
    animatedStars: sequence.displayedStars,
    animatedXp: sequence.displayedXp,
    animatedCoins: sequence.displayedCoins,
    winStreak: sequence.displayedWinStreak,
    onSkip: sequence.skip,
    consumesLife: level.consumesLife,
    isTutorial: !level.consumesLife,
    hasNextLevel: Boolean(loop.nextLevel ?? nextNum !== null),
    isLastLevel: Boolean(nextNum === null || !loop.nextLevel),
    nextLevelId: loop.nextLevel?.id ?? (nextNum !== null ? `level-${nextNum}` : null),
    ...extra,
    ...handlers,
  };
}
