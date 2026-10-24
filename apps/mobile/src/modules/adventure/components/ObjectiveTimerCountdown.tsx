import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface ObjectiveTimerCountdownProps {
  readonly totalTime: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
}

export function ObjectiveTimerCountdown({
  totalTime,
  isGameOver,
  paused = false,
}: ObjectiveTimerCountdownProps): ReactNode {
  const [remainingSec, setRemainingSec] = useState(totalTime);
  const elapsedAccumulatedRef = useRef(0);
  const resumeTimeRef = useRef(Date.now());

  useEffect(() => {
    elapsedAccumulatedRef.current = 0;
    resumeTimeRef.current = Date.now();
    setRemainingSec(totalTime);
  }, [totalTime]);

  useEffect(() => {
    if (paused) {
      elapsedAccumulatedRef.current += Date.now() - resumeTimeRef.current;
      return;
    }
    resumeTimeRef.current = Date.now();
  }, [paused]);

  useEffect(() => {
    if (totalTime <= 0 || isGameOver || paused) return undefined;
    const interval = setInterval(() => {
      const currentElapsedMs = elapsedAccumulatedRef.current + (Date.now() - resumeTimeRef.current);
      const elapsedSec = Math.floor(currentElapsedMs / 1000);
      setRemainingSec(Math.max(0, totalTime - elapsedSec));
    }, 250);
    return () => clearInterval(interval);
  }, [totalTime, isGameOver, paused]);

  if (totalTime <= 0) return null;
  return <span data-testid="objective-live-timer">{remainingSec} s</span>;
}
