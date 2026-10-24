import { useCallback, useEffect, useRef, useState } from 'react';
import type { BoardAnimation } from './types.js';

function pushAnimation(list: BoardAnimation[], anim: BoardAnimation): BoardAnimation[] {
  const filtered =
    anim.type === 'combo_indicator' ? list.filter((a) => a.type !== 'combo_indicator') : list;
  return [...filtered, anim];
}

function useRafCleanup(rafRef: { current: number | null }): void {
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [rafRef]);
}

export function useAnimationEngine(onFrame: () => void) {
  const animationsRef = useRef<BoardAnimation[]>([]);
  const rafIdRef = useRef<number | null>(null);
  const [, setTick] = useState(0);

  const step = useCallback(() => {
    const now = Date.now();
    animationsRef.current = animationsRef.current.filter((a) => now < a.startMs + a.durationMs);
    onFrame();
    if (animationsRef.current.length > 0) {
      rafIdRef.current = requestAnimationFrame(step);
    } else {
      rafIdRef.current = null;
      setTick((t) => t + 1);
    }
  }, [onFrame]);

  const addAnimation = useCallback(
    (anim: BoardAnimation) => {
      animationsRef.current = pushAnimation(animationsRef.current, anim);
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(step);
      }
    },
    [step],
  );

  useRafCleanup(rafIdRef);

  return {
    animations: [...animationsRef.current],
    addAnimation,
    getActiveAnimations: () => animationsRef.current,
  };
}
