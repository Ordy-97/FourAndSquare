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
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    setRemainingSec(totalTime);
  }, [totalTime, paused]);

  useEffect(() => {
    if (totalTime <= 0 || isGameOver || paused) return undefined;
    const interval = setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setRemainingSec(Math.max(0, totalTime - elapsedSec));
    }, 250);
    return () => clearInterval(interval);
  }, [totalTime, isGameOver, paused]);

  if (totalTime <= 0) return null;
  return <span data-testid="objective-live-timer">{remainingSec} s</span>;
}
