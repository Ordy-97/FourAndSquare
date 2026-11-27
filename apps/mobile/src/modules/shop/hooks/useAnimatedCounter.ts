import { useEffect, useRef, useState } from 'react';
import { isReducedMotionPreferred } from '../../board/index.js';

const DURATION_MS = 380;

export function useAnimatedCounter(target: number): number {
  const [displayed, setDisplayed] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const start = currentRef.current;
    if (
      start === target ||
      isReducedMotionPreferred() ||
      typeof requestAnimationFrame === 'undefined'
    ) {
      currentRef.current = target;
      setDisplayed(target);
      return;
    }

    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + (target - start) * eased);
      currentRef.current = next;
      setDisplayed(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return displayed;
}
