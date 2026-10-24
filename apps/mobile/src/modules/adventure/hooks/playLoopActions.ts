import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import type { GameState } from '@fourandsquare/game-core';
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
import {
  getPityDefenseMalus,
  loadPityData,
  recordLevelFailure,
  recordLevelVictory,
} from '../storage/pityStorage.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export function usePlayLoopPity(level: AdventureLevel, attemptCount: number) {
  const [defenseMalus, setDefenseMalus] = useState(0);
  const [nextLevel, setNextLevel] = useState<AdventureLevel | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadPityData().then(() => {
      if (mounted) setDefenseMalus(getPityDefenseMalus(level.id, !level.config.only));
    });
    void getLevelRepository()
      .getAllLevels()
      .then((all) => {
        if (mounted) {
          const next = all.find((l) => l.number === level.number + 1) ?? null;
          setNextLevel(next);
        }
      });
    return () => {
      mounted = false;
    };
  }, [level.id, level.number, level.config.only, attemptCount]);

  return { defenseMalus, nextLevel };
}

export { usePlayLoopAbandon } from './usePlayLoopAbandon.js';

function commitGameOverResult(
  level: AdventureLevel,
  res: ApplyLevelResultOutput,
  previousXp: number,
  arenaUnlockSeen: boolean,
): boolean {
  void useEconomyStore.getState().applyEconomyData(res.nextEconomy);
  if (res.isVictory) void recordLevelVictory(level.id);
  else void recordLevelFailure(level.id);
  return (
    previousXp < ONLINE_UNLOCK_XP && res.nextEconomy.xp >= ONLINE_UNLOCK_XP && !arenaUnlockSeen
  );
}

function buildResult(
  attemptId: string,
  level: AdventureLevel,
  gameState: GameState,
  attempts: Set<string>,
) {
  const prev = toEconomyData(useEconomyStore.getState());
  const res = applyLevelResult({
    attemptId,
    levelNumber: level.number,
    levelConfig: level.config,
    consumesLife: level.consumesLife,
    movesCount: gameState.movesCount,
    playerSquares: gameState.scores.player1,
    playerSeconds: Math.floor((gameState.elapsedMs ?? 0) / 1000),
    margin: gameState.scores.player1 - gameState.scores.player2,
    isVictory: gameState.endResult?.isVictory ?? false,
    endResult: gameState.endResult,
    previousEconomy: prev,
    processedAttempts: attempts,
  });
  return { prev, res };
}

function startResultSequence(
  res: ApplyLevelResultOutput,
  prev: EconomyData,
  level: AdventureLevel,
  nextLevel?: AdventureLevel | null,
): void {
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
    fromLevelNumber: level.number,
    toLevelNumber: nextLevel?.number ?? null,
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
      const unlocked = commitGameOverResult(level, res, prev.xp, prev.arenaUnlockSeen ?? false);
      startResultSequence(res, prev, level, nextLevel);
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
