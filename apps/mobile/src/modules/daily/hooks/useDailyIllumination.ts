import { useCallback, useEffect, useState } from 'react';
import { isReducedMotionPreferred, type BoardIllumination } from '../../board/index.js';

export type DailySequencePhase = 'playing' | 'illuminate' | 'modal';

const ILLUMINATE_DURATION_MS = 1100;

function useIlluminationRaf(
  phase: DailySequencePhase,
  onProgress: (p: number) => void,
  onComplete: () => void,
): void {
  useEffect(() => {
    if (phase !== 'illuminate') return undefined;
    const startMs = Date.now();
    let rafId: number | null = null;
    const tick = () => {
      const frac = Math.min(1, (Date.now() - startMs) / ILLUMINATE_DURATION_MS);
      onProgress(frac);
      if (frac >= 1) onComplete();
      else rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [phase, onProgress, onComplete]);
}

export function useDailyIllumination() {
  const [phase, setPhase] = useState<DailySequencePhase>('playing');
  const [isVictory, setIsVictory] = useState(false);
  const [progress, setProgress] = useState(0);

  const finish = useCallback(() => setPhase('modal'), []);
  useIlluminationRaf(phase, setProgress, finish);

  const start = useCallback((victory: boolean) => {
    setIsVictory(victory);
    if (isReducedMotionPreferred()) {
      setProgress(1);
      setPhase('modal');
      return;
    }
    setProgress(0);
    setPhase('illuminate');
  }, []);

  const reset = useCallback(() => {
    setPhase('playing');
    setProgress(0);
  }, []);

  const illumination: BoardIllumination | null =
    phase === 'illuminate'
      ? { winner: isVictory ? 'player1' : 'player2', progress, isVictory }
      : null;

  return { phase, isVictory, illumination, start, reset };
}
