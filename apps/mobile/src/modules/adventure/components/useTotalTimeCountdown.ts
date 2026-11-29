import { useEffect, useRef, useState } from 'react';

export interface UseTotalTimeCountdownOptions {
  readonly totalTime: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly onTimeUp?: () => void;
}

export function useTotalTimeCountdown(options: UseTotalTimeCountdownOptions): number {
  const { totalTime, isGameOver, paused = false, addedSeconds = 0, onTimeUp } = options;
  const [remainingSec, setRemainingSec] = useState(totalTime);
  const elapsedAccumulatedRef = useRef(0);
  const resumeTimeRef = useRef(Date.now());
  const hasEndedRef = useRef(false);

  useEffect(() => {
    elapsedAccumulatedRef.current = 0;
    resumeTimeRef.current = Date.now();
    hasEndedRef.current = false;
    setRemainingSec(totalTime + addedSeconds);
  }, [totalTime]);

  useEffect(() => {
    if (paused) {
      elapsedAccumulatedRef.current += Date.now() - resumeTimeRef.current;
      return;
    }
    resumeTimeRef.current = Date.now();
  }, [paused]);

  useEffect(() => {
    if (totalTime <= 0 || isGameOver || paused) return;
    const interval = setInterval(() => {
      const currentMs = elapsedAccumulatedRef.current + (Date.now() - resumeTimeRef.current);
      const remaining = Math.max(0, totalTime + addedSeconds - Math.floor(currentMs / 1000));
      setRemainingSec(remaining);
      if (remaining <= 0 && !hasEndedRef.current) {
        hasEndedRef.current = true;
        onTimeUp?.();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [totalTime, addedSeconds, isGameOver, paused, onTimeUp]);

  return remainingSec;
}
