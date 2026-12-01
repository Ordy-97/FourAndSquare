import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { BonusId } from '@fourandsquare/game-core';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getBoardAudio } from '../../board/index.js';
import { useEconomy } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { usePlayResultFeedback } from './PlayResultFeedback.js';
import { ResultDialog } from './ResultDialog.js';

interface PlayResultDialogProps {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly onExit: () => void;
}

const NON_DIALOG_PHASES = new Set(['illuminate', 'idle', 'flight', 'pawn', 'objective', 'done']);

function extractResultStats(playResult: ReturnType<typeof useAdventurePlayLoop>['playResult']) {
  return playResult
    ? {
        isVictory: playResult.isVictory,
        starsEarned: playResult.starsEarned,
        xpGained: playResult.xpGained,
        coinsGained: playResult.coinsGained,
        defeatReason: playResult.defeatReason,
      }
    : { isVictory: false, starsEarned: 0, xpGained: 0, coinsGained: 0, defeatReason: undefined };
}

function resolveBonusesOffered(level: AdventureLevel) {
  const gifted = level.config.bonusPolicy?.gifted;
  if (!gifted) return undefined;
  return Object.entries(gifted)
    .filter(([, count]) => (count ?? 0) > 0)
    .map(([id, count]) => ({ id: id as BonusId, count: count as number }));
}

function usePostResultExitEffect(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  phase: string,
  isSheetOpen: boolean,
  onExit: () => void,
): void {
  useEffect(() => {
    const isPostResult =
      phase === 'flight' || phase === 'pawn' || phase === 'objective' || phase === 'done';
    if (!isSheetOpen && isPostResult && loop.playResult) {
      if (loop.showArenaUnlock) loop.dismissResultDialog();
      else if (!loop.isResultDismissed) onExit();
    }
  }, [phase, isSheetOpen, loop, onExit]);
}

function usePlayResultDialogHandlers(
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

function useDefeatAudioEffect(isDialogOpen: boolean, isVictory: boolean): void {
  useEffect(() => {
    if (isDialogOpen && !isVictory && useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('lose');
    }
  }, [isDialogOpen, isVictory]);
}

function buildResultDialogProps(
  props: PlayResultDialogProps,
  handlers: ReturnType<typeof usePlayResultDialogHandlers>,
  extra: {
    readonly onOpenShop: () => void;
    readonly isShopUnlocked: boolean;
    readonly feedbackSlot: ReactNode;
    readonly disableEscapeOrClose: boolean;
  },
) {
  const { loop, level, sequence } = props;
  const stats = extractResultStats(loop.playResult);
  return {
    levelId: level.id,
    ...stats,
    bonusesOffered: resolveBonusesOffered(level),
    animatedStars: sequence.displayedStars,
    animatedXp: sequence.displayedXp,
    animatedCoins: sequence.displayedCoins,
    winStreak: sequence.displayedWinStreak,
    onSkip: sequence.skip,
    consumesLife: level.consumesLife,
    isTutorial: !level.consumesLife,
    hasNextLevel: Boolean(loop.nextLevel ?? level.number < 72),
    isLastLevel: Boolean(level.number >= 72 || !loop.nextLevel),
    nextLevelId: loop.nextLevel?.id ?? (level.number < 72 ? `level-${level.number + 1}` : null),
    ...extra,
    ...handlers,
  };
}

export function PlayResultDialog(props: PlayResultDialogProps): ReactNode {
  const navigate = useNavigate();
  const { isShopUnlocked } = useEconomy();
  const isDialogOpen =
    Boolean(props.loop.playResult) &&
    !props.loop.isResultDismissed &&
    !NON_DIALOG_PHASES.has(props.sequence.phase);
  const isVictory = Boolean(props.loop.playResult?.isVictory);
  const feedback = usePlayResultFeedback({
    level: props.level,
    isDialogOpen,
    isVictory,
    isCelebrateDone: props.sequence.phase === 'ready',
    starsEarned: props.loop.playResult?.starsEarned ?? 0,
  });
  const handlers = usePlayResultDialogHandlers(props.loop, props.sequence, props.onExit, feedback);
  useDefeatAudioEffect(isDialogOpen, isVictory);
  const dialogProps = buildResultDialogProps(props, handlers, {
    onOpenShop: () => {
      feedback.dismissIfIgnored();
      props.sequence.reset();
      void navigate('/shop');
    },
    isShopUnlocked,
    feedbackSlot: feedback.feedbackSlot,
    disableEscapeOrClose: feedback.isSheetOpen,
  });

  return (
    <>
      <ResultDialog open={isDialogOpen} {...dialogProps} />
      {feedback.sheetNode}
    </>
  );
}
