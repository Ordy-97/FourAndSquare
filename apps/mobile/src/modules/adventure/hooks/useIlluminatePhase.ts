import { useEffect, useState } from 'react';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export function useIlluminatePhase() {
  const phase = useResultSequenceStore((s) => s.phase);
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase !== 'illuminate') {
      setProgress(0);
      return;
    }
    const startMs = Date.now();
    let frameId: number | null = null;

    const tick = () => {
      const elapsed = Date.now() - startMs;
      const frac = Math.min(1, elapsed / SEQUENCE_DURATIONS.illuminateMs);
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
  }, [phase, dispatch]);

  return { isIlluminating: phase === 'illuminate', progress };
}
