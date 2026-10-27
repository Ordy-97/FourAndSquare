import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import type { AdaptiveTuning, GameState } from '@fourandsquare/game-core';
import { computeAdaptiveTuning, resolveAiProfile } from '@fourandsquare/game-core';
import {
  ONLINE_UNLOCK_XP,
  calculateTotalStars,
  toEconomyData,
  useEconomyStore,
  type EconomyData,
} from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { applyLevelResult, type ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { getLevelStats, loadAdventureStats, recordLevelResult } from '../storage/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export { usePlayLoopAbandon } from './usePlayLoopAbandon.js';

export function usePlayLoopPity(level: AdventureLevel, attemptCount: number) {
  const [adaptiveTuning, setAdaptiveTuning] = useState<AdaptiveTuning>({
    attackDelta: 0,
    defenseDelta: 0,
    hintAfterMs: null,
  });
  const [nextLevel, setNextLevel] = useState<AdventureLevel | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadAdventureStats().then(() => {
      if (!mounted) return;
      if (level.config.only || level.tutorial.length > 0) {
        setAdaptiveTuning({ attackDelta: 0, defenseDelta: 0, hintAfterMs: null });
        return;
      }
      const failStreak = getLevelStats(level.id).consecutiveFailures;
      const aiProfile = resolveAiProfile(level.config.iaLevel ?? 0);
      setAdaptiveTuning(computeAdaptiveTuning(aiProfile, failStreak, level.adaptiveStart));
    });
    void getLevelRepository()
      .getAllLevels()
      .then((all) => {
        if (mounted) setNextLevel(all.find((l) => l.number === level.number + 1) ?? null);
      });
    return () => {
      mounted = false;
    };
  }, [
    level.id,
    level.number,
    level.config.only,
    level.config.iaLevel,
    level.tutorial.length,
    level.adaptiveStart,
    attemptCount,
  ]);

  return { adaptiveTuning, defenseMalus: -adaptiveTuning.defenseDelta, nextLevel };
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
  return prevXp < ONLINE_UNLOCK_XP && res.nextEconomy.xp >= ONLINE_UNLOCK_XP && !seen;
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

function startSeq(
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  lvl: AdventureLevel,
  next?: AdventureLevel | null,
) {
  useResultSequenceStore.getState().startSequence({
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
    toLevelNumber: next?.number ?? null,
    chapterUnlocked: false,
  });
}

export function usePlayLoopGameOver(
  attemptId: string,
  level: AdventureLevel,
  processedAttempts: MutableRefObject<Set<string>>,
  nextLevel?: AdventureLevel | null,
) {
  const [playResult, setPlayResult] = useState<ApplyLevelResultOutput | null>(null);
  const [showArenaUnlock, setShowArenaUnlock] = useState(false);
  const [isResultDismissed, setIsResultDismissed] = useState(false);

  const handleGameOver = useCallback(
    (gameState: GameState) => {
      if (processedAttempts.current.has(attemptId)) return;
      const { prev, res } = buildResult(attemptId, level, gameState, processedAttempts.current);
      if (res.isDuplicate) return;
      processedAttempts.current.add(attemptId);
      const unlocked = commitResult({
        level,
        res,
        prevXp: prev.xp,
        seen: prev.arenaUnlockSeen ?? false,
        state: gameState,
      });
      startSeq(res, prev, level, nextLevel);
      setPlayResult(res);
      if (unlocked) setShowArenaUnlock(true);
    },
    [attemptId, level, processedAttempts, nextLevel],
  );

  return {
    playResult,
    setPlayResult,
    showArenaUnlock,
    setShowArenaUnlock,
    isResultDismissed,
    dismissResultDialog: () => setIsResultDismissed(true),
    resetResultDismissed: () => setIsResultDismissed(false),
    handleGameOver,
  };
}
