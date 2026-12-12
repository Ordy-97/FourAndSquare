import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findOpponentThreats, type Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { isLockPuzzleConfig } from '../services/lockPuzzle.js';

const LOCK_UNDO_WINDOW_MS = 3000;

function useUndoTimer() {
  const ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = useCallback(() => {
    if (ref.current) clearTimeout(ref.current);
    ref.current = null;
  }, []);
  const schedule = useCallback((fn: () => void) => {
    if (ref.current) clearTimeout(ref.current);
    ref.current = setTimeout(fn, LOCK_UNDO_WINDOW_MS);
  }, []);
  useEffect(() => clear, [clear]);
  return { clear, schedule };
}

function resolveLockPuzzleUiState(session: ReturnType<typeof useGameSession>) {
  const isLockPuzzle =
    isLockPuzzleConfig(session.state.config) && !session.state.endResult.isGameOver;
  const lockUsed = session.bonusState?.bonusUsed?.includes('lock') ?? false;
  return {
    isLockPuzzle,
    emphasizeLock: isLockPuzzle && !lockUsed,
    lockPuzzleStep: isLockPuzzle ? ((lockUsed ? 'block' : 'lock') as 'lock' | 'block') : null,
  };
}

function useThreatPoints(
  isLockSelecting: boolean,
  isLockPuzzle: boolean,
  state: ReturnType<typeof useGameSession>['state'],
) {
  return useMemo(
    () => (isLockSelecting || isLockPuzzle ? findOpponentThreats(state, 'player2') : []),
    [isLockSelecting, isLockPuzzle, state],
  );
}

function useLockBonusAction(session: ReturnType<typeof useGameSession>) {
  const [isLockSelecting, setIsLockSelecting] = useState(false);
  const [undoableLockPoint, setUndoableLockPoint] = useState<Point | null>(null);
  const timer = useUndoTimer();
  const { isLockPuzzle, emphasizeLock, lockPuzzleStep } = resolveLockPuzzleUiState(session);
  const lockThreatPoints = useThreatPoints(isLockSelecting, isLockPuzzle, session.state);

  const applyLockAt = useCallback(
    (point: Point) => {
      const res = session.useBonus('lock', point);
      if (!res.success) return;
      void useEconomyStore.getState().consumeBonus('lock');
      setIsLockSelecting(false);
      setUndoableLockPoint(point);
      timer.schedule(() => setUndoableLockPoint(null));
    },
    [session, timer],
  );

  const undoRecentLock = useCallback(() => {
    if (!undoableLockPoint) return;
    timer.clear();
    session.revertLock?.(undoableLockPoint);
    void useEconomyStore.getState().grantBonus('lock', 1);
    setUndoableLockPoint(null);
  }, [session, timer, undoableLockPoint]);

  return {
    isLockSelecting,
    emphasizeLock,
    lockPuzzleStep,
    lockThreatPoints,
    undoableLockPoint,
    startLock: useCallback(() => setIsLockSelecting(true), []),
    cancelLock: useCallback(() => setIsLockSelecting(false), []),
    applyLockAt,
    undoRecentLock,
    commitPendingUndo: useCallback(() => {
      timer.clear();
      setUndoableLockPoint(null);
    }, [timer]),
  };
}

export function useActiveGameBoardBonuses(session: ReturnType<typeof useGameSession>) {
  const [bonusHintPoint, setBonusHintPoint] = useState<Point | null>(null);
  const [showHourglassBonus, setShowHourglassBonus] = useState(false);
  const lock = useLockBonusAction(session);

  const triggerHourglass = useCallback(() => {
    setShowHourglassBonus(true);
    setTimeout(() => setShowHourglassBonus(false), 1800);
  }, []);

  const clearHint = useCallback(() => setBonusHintPoint(null), []);

  return {
    bonusHintPoint,
    setBonusHintPoint,
    clearHint,
    showHourglassBonus,
    triggerHourglass,
    ...lock,
  };
}
