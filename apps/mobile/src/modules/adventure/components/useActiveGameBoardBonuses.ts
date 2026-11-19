import { useCallback, useState } from 'react';
import type { Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';

function useLockBonusAction(session: ReturnType<typeof useGameSession>) {
  const [isLockSelecting, setIsLockSelecting] = useState(false);
  const [pendingLockPoint, setPendingLockPoint] = useState<Point | null>(null);

  const startLock = useCallback(() => {
    setIsLockSelecting(true);
    setPendingLockPoint(null);
  }, []);

  const cancelLock = useCallback(() => {
    setIsLockSelecting(false);
    setPendingLockPoint(null);
  }, []);

  const confirmLock = useCallback(() => {
    if (!pendingLockPoint) return;
    const res = session.useBonus('lock', pendingLockPoint);
    if (res.success) void useEconomyStore.getState().consumeBonus('lock');
    setIsLockSelecting(false);
    setPendingLockPoint(null);
  }, [pendingLockPoint, session]);

  return {
    isLockSelecting,
    pendingLockPoint,
    setPendingLockPoint,
    startLock,
    cancelLock,
    confirmLock,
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
