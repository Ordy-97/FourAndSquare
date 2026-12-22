import { useCallback, useRef, useState } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { usePlayLoopAbandon, usePlayLoopGameOver, usePlayLoopPity } from './playLoopActions.js';

function createAttemptId(levelId: string): string {
  return `${levelId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function useAdventurePlayLoop(level: AdventureLevel) {
  const [attemptId, setAttemptId] = useState(() => createAttemptId(level.id));
  const [attemptCount, setAttemptCount] = useState(1);
  const processedAttempts = useRef(new Set<string>());

  const { adaptiveTuning, defenseMalus, nextLevel, allLevels } = usePlayLoopPity(
    level,
    attemptCount,
  );
  const abandon = usePlayLoopAbandon(attemptId, level, processedAttempts);
  const game = usePlayLoopGameOver({ attemptId, level, processedAttempts, nextLevel, allLevels });

  const handleReplay = useCallback(() => {
    setAttemptId(createAttemptId(level.id));
    setAttemptCount((c) => c + 1);
    game.resetResultDismissed();
    game.clearRewardsOutcome();
    game.setPlayResult(null);
  }, [level.id, game]);

  const handleCloseArenaUnlock = useCallback(() => {
    game.setShowArenaUnlock(false);
    void useEconomyStore.getState().markArenaUnlockSeen();
  }, [game]);
  return {
    attemptId,
    attemptCount,
    defenseMalus,
    adaptiveTuning,
    playResult: game.playResult,
    rewardsOutcome: game.rewardsOutcome,
    onboardingMetrics: game.onboardingMetrics,
    showArenaUnlock: game.showArenaUnlock,
    isResultDismissed: game.isResultDismissed,
    dismissResultDialog: game.dismissResultDialog,
    showAbandonDialog: abandon.showAbandonDialog,
    nextLevel: game.nextLevel ?? nextLevel,
    handleGameOver: game.handleGameOver,
    requestBack: abandon.requestBack,
    confirmAbandon: abandon.confirmAbandon,
    cancelAbandon: abandon.cancelAbandon,
    handleReplay,
    handleCloseArenaUnlock,
  };
}
