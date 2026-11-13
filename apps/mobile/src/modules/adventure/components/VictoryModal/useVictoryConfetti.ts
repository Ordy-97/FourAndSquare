import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const CONFETTI_CONFIG = {
  particleCount: 80,
  spread: 70,
  origin: { y: 0.5 },
  colors: ['#F5C518', '#2E3192', '#FDFDF8'],
};

export function useVictoryConfetti(open: boolean): void {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    let canvas: HTMLCanvasElement | null = null;
    let fireConfetti: ReturnType<typeof confetti.create> | null = null;
    try {
      canvas = document.createElement('canvas');
      if (!canvas.getContext || !canvas.getContext('2d')) return;
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '1400';
      document.body.appendChild(canvas);
      fireConfetti = confetti.create(canvas, { resize: true, useWorker: false });
      void fireConfetti(CONFETTI_CONFIG);
    } catch {
      // Silent error for SSR or headless test environments
    }
    return () => {
      try {
        fireConfetti?.reset();
        if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      } catch {
        // cleanup safe
      }
    };
  }, [open]);
}
