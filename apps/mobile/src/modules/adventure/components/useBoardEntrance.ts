import { useCallback, useEffect, useState } from 'react';
import {
  pickEntrance,
  defaultRandomPort,
  isReducedMotionPreferred,
  registerEntranceController,
  ENTRANCE_MAX_DURATION_MS,
  type BoardEntranceAnimation,
} from '../../board/index.js';

let lastEntranceAnimation: BoardEntranceAnimation | null = null;

export interface BoardEntranceResult {
  readonly entranceAnimation: BoardEntranceAnimation | undefined;
  readonly isEntranceAnimating: boolean;
  readonly stopEntranceAnimation: () => void;
}

export function useBoardEntrance(levelId: string, attemptId: string): BoardEntranceResult {
  const isReduced = isReducedMotionPreferred();
  const [entranceAnimation, setEntranceAnimation] = useState<BoardEntranceAnimation | undefined>(
    () => {
      if (isReduced) return undefined;
      const picked = pickEntrance(levelId, lastEntranceAnimation, defaultRandomPort);
      lastEntranceAnimation = picked;
      return picked;
    },
  );
  const [isEntranceAnimating, setIsEntranceAnimating] = useState(Boolean(entranceAnimation));

  const restart = useCallback(() => {
    const picked = pickEntrance(levelId, lastEntranceAnimation, defaultRandomPort);
    lastEntranceAnimation = picked;
    setEntranceAnimation(picked);
    setIsEntranceAnimating(true);
  }, [levelId]);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    registerEntranceController({
      restart,
      isAnimating: () => isEntranceAnimating,
    });
    return () => registerEntranceController(null);
  }, [restart, isEntranceAnimating]);

  useEffect(() => {
    if (!entranceAnimation || !isEntranceAnimating) return undefined;
    const timer = setTimeout(() => setIsEntranceAnimating(false), ENTRANCE_MAX_DURATION_MS);
    return () => clearTimeout(timer);
  }, [entranceAnimation, isEntranceAnimating, attemptId]);

  return {
    entranceAnimation,
    isEntranceAnimating,
    stopEntranceAnimation: () => setIsEntranceAnimating(false),
  };
}
