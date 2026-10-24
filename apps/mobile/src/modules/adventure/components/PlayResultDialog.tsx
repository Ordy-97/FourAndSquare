import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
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
    phase !== 'pawn' &&
    phase !== 'done'
  );
}

function usePlayResultDialogHandlers(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  sequence: ReturnType<typeof useResultSequence>,
  onExit: () => void,
) {
  const navigate = useNavigate();

  const handleContinue = () => {
    if (sequence.phase === 'celebrate' || sequence.phase === 'ready') {
      sequence.handleContinue();
    } else if (loop.showArenaUnlock) {
      loop.dismissResultDialog();
    } else {
      onExit();
    }
  };

  const handleReplay = () => {
    sequence.reset();
    loop.handleReplay();
  };

  const handleNext = () => {
    sequence.reset();
    if (loop.nextLevel) void navigate(`/adventure/play/${loop.nextLevel.id}`);
  };

  useEffect(() => {
    if ((sequence.phase === 'pawn' || sequence.phase === 'done') && loop.playResult) {
      if (loop.showArenaUnlock) loop.dismissResultDialog();
      else onExit();
    }
  }, [sequence.phase, loop.playResult, loop.showArenaUnlock, loop, onExit]);

  return { handleContinue, handleReplay, handleNext };
}

export function PlayResultDialog({
  loop,
  level,
  sequence,
  onExit,
}: PlayResultDialogProps): ReactNode {
  const stats = extractResultStats(loop.playResult);
  const isDialogOpen = shouldShowDialog(loop.playResult, loop.isResultDismissed, sequence.phase);
  const { handleContinue, handleReplay, handleNext } = usePlayResultDialogHandlers(
    loop,
    sequence,
    onExit,
  );
  useEffect(() => {
    if (isDialogOpen && !stats.isVictory && useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('lose');
    }
  }, [isDialogOpen, stats.isVictory]);

  return (
    <ResultDialog
      open={isDialogOpen}
      {...stats}
      animatedStars={sequence.displayedStars}
      animatedXp={sequence.displayedXp}
      animatedCoins={sequence.displayedCoins}
      winStreak={sequence.displayedWinStreak}
      onSkip={sequence.skip}
      consumesLife={level.consumesLife}
      isTutorial={!level.consumesLife}
      hasNextLevel={Boolean(loop.nextLevel)}
      onContinue={handleContinue}
      onReplay={handleReplay}
      onNextLevel={handleNext}
    />
  );
}
