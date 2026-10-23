import { useCallback, useEffect, useRef, useState } from 'react';
import type { BoardAnimation } from './types.js';

export function useAnimationEngine(onFrame: () => void) {
  const animationsRef = useRef<BoardAnimation[]>([]);
  const rafIdRef = useRef<number | null>(null);
  const [, setTick] = useState(0);

  const step = useCallback(() => {
    const now = Date.now();
    animationsRef.current = animationsRef.current.filter(
      (anim) => now < anim.startMs + anim.durationMs,
    );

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
      animationsRef.current.push(anim);
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(step);
      }
    },
    [step],
  );

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  return {
    animations: [...animationsRef.current],
    addAnimation,
    getActiveAnimations: () => animationsRef.current,
  };
}
