import { useEffect, useRef, useState, type MutableRefObject } from 'react';

export interface UseTotalTimeCountdownOptions {
  readonly totalTime: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly onTimeUp?: () => void;
}

function usePauseTracking(
  paused: boolean,
  elapsedAccumulatedRef: MutableRefObject<number>,
  resumeTimeRef: MutableRefObject<number>,
  wasPausedRef: MutableRefObject<boolean>,
): void {
  useEffect(() => {
    if (paused) {
      if (!wasPausedRef.current) {
        elapsedAccumulatedRef.current += Math.max(0, Date.now() - resumeTimeRef.current);
      }
      wasPausedRef.current = true;
      return;
    }
    if (wasPausedRef.current) {
      resumeTimeRef.current = Date.now();
      wasPausedRef.current = false;
    }
  }, [paused, elapsedAccumulatedRef, resumeTimeRef, wasPausedRef]);
}

export function useTotalTimeCountdown(options: UseTotalTimeCountdownOptions): number {
  const { totalTime, isGameOver, paused = false, addedSeconds = 0, onTimeUp } = options;
  const [remainingSec, setRemainingSec] = useState(totalTime);
  const elapsedAccumulatedRef = useRef(0);
  const resumeTimeRef = useRef(Date.now());
  const wasPausedRef = useRef(paused);
  const hasEndedRef = useRef(false);

  useEffect(() => {
    elapsedAccumulatedRef.current = 0;
    resumeTimeRef.current = Date.now();
    wasPausedRef.current = paused;
    hasEndedRef.current = false;
    setRemainingSec(totalTime + addedSeconds);
  }, [totalTime]);

  usePauseTracking(paused, elapsedAccumulatedRef, resumeTimeRef, wasPausedRef);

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
