import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import { ONLINE_UNLOCK_XP, toEconomyData, useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { applyLevelResult, type ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import { getLevelRepository } from '../services/levelRepository.js';
import {
  getPityDefenseMalus,
  loadPityData,
  recordLevelFailure,
  recordLevelVictory,
} from '../storage/pityStorage.js';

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
    isVictory: gameState.endResult?.isVictory ?? false,
    endResult: gameState.endResult,
    previousEconomy: prev,
    processedAttempts: attempts,
  });
  return { prev, res };
}

export function usePlayLoopGameOver(
  attemptId: string,
  level: AdventureLevel,
  processedAttempts: MutableRefObject<Set<string>>,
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
      setTimeout(() => {
        setPlayResult(res);
        if (unlocked) setShowArenaUnlock(true);
      }, 500);
    },
    [attemptId, level, processedAttempts],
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
