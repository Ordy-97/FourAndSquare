import { useCallback, useState, type MutableRefObject } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { resolveNextActiveLevel } from '../services/progression.js';
import {
  buildPlayResult,
  commitPlayResult,
  computeExpectedStonesGained,
  startResultSequence,
  type PlayResultContext,
} from './playLoopCommit.js';
import { recordAdventureRewardsOutcome, type AdventureRewardsOutcome } from './playLoopRewards.js';
import type { OnboardingAttemptMetrics } from './useOnboardingMetrics.js';

export { usePlayLoopAbandon } from './usePlayLoopAbandon.js';
export { usePlayLoopPity } from './usePlayLoopPity.js';

export interface PlayLoopGameOverParams {
  readonly attemptId: string;
  readonly level: AdventureLevel;
  readonly processedAttempts: MutableRefObject<Set<string>>;
  readonly nextLevel?: AdventureLevel | null;
  readonly allLevels?: readonly AdventureLevel[];
}

const MAX_ADVENTURE_LEVEL = 72;

function resolveNextTarget(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  allLevels?: readonly AdventureLevel[],
  nextLevel?: AdventureLevel | null,
): AdventureLevel | null {
  if (level.number >= MAX_ADVENTURE_LEVEL) return null;
  return allLevels
    ? resolveNextActiveLevel(allLevels, res.nextEconomy.completedLevels)
    : (nextLevel ?? null);
}

function processGameOverCommit(
  params: PlayLoopGameOverParams,
  gameState: GameState,
  context?: PlayResultContext,
) {
  const { attemptId, level, processedAttempts, nextLevel, allLevels } = params;
  if (processedAttempts.current.has(attemptId)) return null;
  const { prev, res } = buildPlayResult(attemptId, level, gameState, {
    processedAttempts: processedAttempts.current,
    context,
  });
  if (res.isDuplicate) return null;
  processedAttempts.current.add(attemptId);
  const stonesGained = computeExpectedStonesGained(level, res, prev);
  const resWithStones: ApplyLevelResultOutput = stonesGained > 0 ? { ...res, stonesGained } : res;
  const unlocked = commitPlayResult(level, resWithStones, prev, gameState);
  const resolved = resolveNextTarget(level, resWithStones, allLevels, nextLevel);
  startResultSequence(resWithStones, prev, level, {
    next: resolved,
    openedNewObjective: context?.openedNewObjective,
  });
  return { res: resWithStones, resolved, unlocked };
}

export function usePlayLoopGameOver(params: PlayLoopGameOverParams) {
  const [playResult, setPlayResult] = useState<ApplyLevelResultOutput | null>(null);
  const [onboardingMetrics, setOnboardingMetrics] = useState<OnboardingAttemptMetrics>();
  const [showArenaUnlock, setShowArenaUnlock] = useState(false);
  const [isResultDismissed, setIsResultDismissed] = useState(false);
  const [targetNextLevel, setTargetNextLevel] = useState<AdventureLevel | null>(
    params.nextLevel ?? null,
  );
  const [rewardsOutcome, setRewardsOutcome] = useState<AdventureRewardsOutcome | null>(null);
  const handleGameOver = useCallback(
    (gameState: GameState, metrics?: OnboardingAttemptMetrics, context?: PlayResultContext) => {
      const outcome = processGameOverCommit(params, gameState, context);
      if (!outcome) return;
      setOnboardingMetrics(metrics);
      setTargetNextLevel(outcome.resolved);
      setPlayResult(outcome.res);
      if (outcome.unlocked) setShowArenaUnlock(true);
      void recordAdventureRewardsOutcome(params.level, outcome.res, gameState).then(
        setRewardsOutcome,
      );
    },
    [params],
  );
  return {
    playResult,
    rewardsOutcome,
    clearRewardsOutcome: () => setRewardsOutcome(null),
    onboardingMetrics,
    setPlayResult,
    showArenaUnlock,
    setShowArenaUnlock,
    isResultDismissed,
    nextLevel: targetNextLevel ?? params.nextLevel,
    dismissResultDialog: () => setIsResultDismissed(true),
    resetResultDismissed: () => setIsResultDismissed(false),
    handleGameOver,
  };
}
