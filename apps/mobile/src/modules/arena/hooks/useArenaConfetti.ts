import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const ARENA_CONFETTI_CONFIG = {
  particleCount: 90,
  spread: 72,
  origin: { y: 0.48 },
  colors: ['#F5C518', '#2E3192', '#F2594B', '#FDFDF8'],
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useArenaConfetti(active: boolean): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined' || prefersReducedMotion()) return;
    let canvas: HTMLCanvasElement | null = null;
    let fire: ReturnType<typeof confetti.create> | null = null;
    try {
      canvas = document.createElement('canvas');
      if (!canvas.getContext || !canvas.getContext('2d')) return;
      Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '1500',
      });
      document.body.appendChild(canvas);
      fire = confetti.create(canvas, { resize: true, useWorker: false });
      void fire(ARENA_CONFETTI_CONFIG);
    } catch {
      // Safe fallback in headless/SSR test environments
    }
    return () => {
      try {
        fire?.reset();
        canvas?.parentNode?.removeChild(canvas);
      } catch {
        // Cleanup safe
      }
    };
  }, [active]);
}
