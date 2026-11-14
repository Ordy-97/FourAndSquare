import { useEffect, type ReactNode } from 'react';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { ResultDialog } from './ResultDialog.js';

interface PlayResultDialogProps {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly onExit: () => void;
}

function extractResultStats(playResult: ReturnType<typeof useAdventurePlayLoop>['playResult']) {
  if (!playResult) {
    return {
      isVictory: false,
      starsEarned: 0,
      xpGained: 0,
      coinsGained: 0,
      defeatReason: undefined,
    };
  }
  return {
    isVictory: playResult.isVictory,
    starsEarned: playResult.starsEarned,
    xpGained: playResult.xpGained,
    coinsGained: playResult.coinsGained,
    defeatReason: playResult.defeatReason,
  };
}

function shouldShowDialog(playResult: unknown, isDismissed: boolean, phase: string): boolean {
  return (
    Boolean(playResult) &&
    !isDismissed &&
    phase !== 'illuminate' &&
    phase !== 'idle' &&
    phase !== 'flight' &&
    phase !== 'pawn' &&
    phase !== 'objective' &&
    phase !== 'done'
  );
}

function usePlayResultDialogHandlers(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  sequence: ReturnType<typeof useResultSequence>,
  onExit: () => void,
) {
  const handleNext = () => {
    sequence.handleContinue();
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };

  const handleReplay = () => {
    sequence.reset();
    loop.handleReplay();
  };

  const handleClose = () => {
    sequence.reset();
    onExit();
  };

  const handleBackToMap = () => {
    sequence.reset();
    onExit();
  };

  useEffect(() => {
    const isPostResultPhase =
      sequence.phase === 'flight' ||
      sequence.phase === 'pawn' ||
      sequence.phase === 'objective' ||
      sequence.phase === 'done';
    if (isPostResultPhase && loop.playResult) {
      if (loop.showArenaUnlock) {
        loop.dismissResultDialog();
      } else if (!loop.isResultDismissed) {
        onExit();
      }
    }
  }, [sequence.phase, loop.playResult, loop.showArenaUnlock, loop.isResultDismissed, loop, onExit]);

  return { handleContinue: handleNext, handleReplay, handleNext, handleClose, handleBackToMap };
}

function useDefeatAudioEffect(isDialogOpen: boolean, isVictory: boolean): void {
  useEffect(() => {
    if (isDialogOpen && !isVictory && useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('lose');
    }
  }, [isDialogOpen, isVictory]);
}

export function PlayResultDialog({
  loop,
  level,
  sequence,
  onExit,
}: PlayResultDialogProps): ReactNode {
  const stats = extractResultStats(loop.playResult);
  const isDialogOpen = shouldShowDialog(loop.playResult, loop.isResultDismissed, sequence.phase);
  const { handleContinue, handleReplay, handleNext, handleClose, handleBackToMap } =
    usePlayResultDialogHandlers(loop, sequence, onExit);
  const nextLevelId =
    loop.nextLevel?.id ?? (level.number < 22 ? `level-${level.number + 1}` : null);
  const isLastLevel = Boolean(level.number >= 22 || !loop.nextLevel);
  useDefeatAudioEffect(isDialogOpen, stats.isVictory);

  return (
    <ResultDialog
      levelId={level.id}
      open={isDialogOpen}
      {...stats}
      animatedStars={sequence.displayedStars}
      animatedXp={sequence.displayedXp}
      animatedCoins={sequence.displayedCoins}
      winStreak={sequence.displayedWinStreak}
      onSkip={sequence.skip}
      consumesLife={level.consumesLife}
      isTutorial={!level.consumesLife}
      hasNextLevel={Boolean(loop.nextLevel ?? level.number < 22)}
      isLastLevel={isLastLevel}
      nextLevelId={nextLevelId}
      onContinue={handleContinue}
      onReplay={handleReplay}
      onNextLevel={handleNext}
      onViewProgress={handleClose}
      onBackToMap={handleBackToMap}
      onClose={handleClose}
    />
  );
}
