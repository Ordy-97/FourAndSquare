import { useCallback, useRef } from 'react';
import { analyticsService } from '../../../services/analyticsService.js';

export interface OnboardingAttemptMetrics {
  readonly aimlessMoves: number;
  readonly refusedTaps: number;
}

export function useOnboardingMetrics(levelId: string, levelNumber: number) {
  const startMsRef = useRef(Date.now());
  const firstSquareTrackedRef = useRef(false);
  const aimlessCountRef = useRef(0);
  const refusedCountRef = useRef(0);

  const resetStartClock = useCallback(() => {
    startMsRef.current = Date.now();
  }, []);

  const recordRefusedTap = useCallback(() => {
    refusedCountRef.current += 1;
  }, []);

  const recordMoveMetrics = useCallback(
    (isProgress: boolean, newSquaresCount: number, movesBefore: number) => {
      if (!isProgress) {
        aimlessCountRef.current += 1;
      }
      if (newSquaresCount > 0 && !firstSquareTrackedRef.current) {
        firstSquareTrackedRef.current = true;
        analyticsService.track({
          eventName: 'first_square',
          properties: {
            levelId,
            timeToFirstSquareMs: Math.max(0, Date.now() - startMsRef.current),
            movesBefore,
          },
        });
      }
    },
    [levelId],
  );

  const getAttemptMetrics = useCallback((): OnboardingAttemptMetrics | undefined => {
    if (levelNumber < 1 || levelNumber > 6) return undefined;
    return {
      aimlessMoves: aimlessCountRef.current,
      refusedTaps: refusedCountRef.current,
    };
  }, [levelNumber]);

  return { resetStartClock, recordRefusedTap, recordMoveMetrics, getAttemptMetrics };
}
