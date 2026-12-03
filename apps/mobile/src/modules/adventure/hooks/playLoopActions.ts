import { useCallback, useState, type MutableRefObject } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import {
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  calculateTotalStars,
  toEconomyData,
  useEconomyStore,
  type EconomyData,
} from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { applyLevelResult, type ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { resolveNextActiveLevel } from '../services/progression.js';
import { recordLevelResult } from '../storage/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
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

interface CommitParams {
  readonly level: AdventureLevel;
  readonly res: ApplyLevelResultOutput;
  readonly prevXp: number;
  readonly seen: boolean;
  readonly state: GameState;
}

function commitResult(params: CommitParams): boolean {
  const { level, res, prevXp, seen, state } = params;
  void useEconomyStore.getState().applyEconomyData(res.nextEconomy);
  void recordLevelResult(level.id, {
    isVictory: res.isVictory,
    movesCount: state.movesCount,
    durationMs: state.elapsedMs ?? 0,
    starsEarned: res.starsEarned,
  });
  const justUnlockedByLevel = level.number === ONLINE_UNLOCK_LEVEL && res.isVictory;
  const justUnlockedByXp = prevXp < ONLINE_UNLOCK_XP && res.nextEconomy.xp >= ONLINE_UNLOCK_XP;
  return (justUnlockedByLevel || justUnlockedByXp) && !seen;
}

function buildResult(
  attemptId: string,
  level: AdventureLevel,
  state: GameState,
  attempts: Set<string>,
) {
  const prev = toEconomyData(useEconomyStore.getState());
  const res = applyLevelResult({
    attemptId,
    levelNumber: level.number,
    levelConfig: level.config,
    consumesLife: level.consumesLife,
    movesCount: state.movesCount,
    playerSquares: state.scores.player1,
    playerSeconds: Math.floor((state.elapsedMs ?? 0) / 1000),
    margin: state.scores.player1 - state.scores.player2,
    isVictory: state.endResult?.isVictory ?? false,
    endResult: state.endResult,
    previousEconomy: prev,
    processedAttempts: attempts,
  });
  return { prev, res };
}
const MAX_ADVENTURE_LEVEL = 72;
function startSeq(
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  lvl: AdventureLevel,
  next?: AdventureLevel | null,
) {
  const nextLevelNumber =
    lvl.number >= MAX_ADVENTURE_LEVEL
      ? null
      : (next?.number ?? (lvl.number < MAX_ADVENTURE_LEVEL ? lvl.number + 1 : null));
  useResultSequenceStore.getState().startSequence({
    sequenceId: `seq_${lvl.id}_${Date.now()}`,
    isVictory: res.isVictory,
    starsEarned: res.starsEarned,
    xpGained: res.xpGained,
    coinsGained: res.coinsGained,
    previousCoins: prev.coins,
    previousStars: calculateTotalStars(prev.completedLevels),
    previousWinStreak: prev.winStreak ?? 0,
    nextWinStreak: res.nextEconomy.winStreak ?? 0,
    defeatReason: res.defeatReason,
    fromLevelNumber: lvl.number,
    toLevelNumber: nextLevelNumber,
    chapterUnlocked: true,
    autoOpenNext: false,
    advancePawn: res.isFirstWin,
  });
}

function processGameOverCommit(
  params: PlayLoopGameOverParams,
  gameState: GameState,
): { res: ApplyLevelResultOutput; resolved: AdventureLevel | null; unlocked: boolean } | null {
  const { attemptId, level, processedAttempts, nextLevel, allLevels } = params;
  if (processedAttempts.current.has(attemptId)) return null;
  const { prev, res } = buildResult(attemptId, level, gameState, processedAttempts.current);
  if (res.isDuplicate) return null;
  processedAttempts.current.add(attemptId);
  const unlocked = commitResult({
    level,
    res,
    prevXp: prev.xp,
    seen: prev.arenaUnlockSeen ?? false,
    state: gameState,
  });
  const resolved =
    level.number >= MAX_ADVENTURE_LEVEL
      ? null
      : allLevels
        ? resolveNextActiveLevel(allLevels, res.nextEconomy.completedLevels)
        : (nextLevel ?? null);
  startSeq(res, prev, level, resolved);
  return { res, resolved, unlocked };
}
export function usePlayLoopGameOver(params: PlayLoopGameOverParams) {
  const [playResult, setPlayResult] = useState<ApplyLevelResultOutput | null>(null);
  const [onboardingMetrics, setOnboardingMetrics] = useState<OnboardingAttemptMetrics>();
  const [showArenaUnlock, setShowArenaUnlock] = useState(false);
  const [isResultDismissed, setIsResultDismissed] = useState(false);
  const [targetNextLevel, setTargetNextLevel] = useState<AdventureLevel | null>(
    params.nextLevel ?? null,
  );
  const handleGameOver = useCallback(
    (gameState: GameState, metrics?: OnboardingAttemptMetrics) => {
      const outcome = processGameOverCommit(params, gameState);
      if (!outcome) return;
      setOnboardingMetrics(metrics);
      setTargetNextLevel(outcome.resolved);
      setPlayResult(outcome.res);
      if (outcome.unlocked) setShowArenaUnlock(true);
    },
    [params],
  );
  return {
    playResult,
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
