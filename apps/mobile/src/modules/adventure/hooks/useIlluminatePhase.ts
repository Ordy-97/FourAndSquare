import { useEffect, useState } from 'react';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export function useIlluminatePhase() {
  const phase = useResultSequenceStore((s) => s.phase);
  const isVictory = useResultSequenceStore((s) => Boolean(s.context?.isVictory));
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase !== 'illuminate') {
      setProgress(0);
      return;
    }
    const durationMs = isVictory
      ? SEQUENCE_DURATIONS.victoryIlluminateMs
      : SEQUENCE_DURATIONS.illuminateMs;
    const startMs = Date.now();
    let frameId: number | null = null;

    const tick = () => {
      const elapsed = Date.now() - startMs;
      const frac = Math.min(1, elapsed / durationMs);
      setProgress(frac);
      if (frac >= 1) {
        dispatch({ type: 'FINISH_ILLUMINATE' });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [phase, isVictory, dispatch]);

  return { isIlluminating: phase === 'illuminate', progress };
}
