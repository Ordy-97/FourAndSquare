import { useLayoutEffect, useEffect, useRef, type RefObject } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function setHeightVariables(height: number): void {
  if (typeof document === 'undefined') return;
  const heightPx = `${height}px`;
  document.documentElement.style.setProperty('--bottom-nav-actual-height', heightPx);
  document.documentElement.style.setProperty('--bottom-nav-total-height', heightPx);
}

export function useBottomNavHeight(): RefObject<HTMLElement | null> {
  const ref = useRef<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const measureAndApply = () => {
      const rect = el.getBoundingClientRect();
      const height = Math.round(rect.height);
      if (height > 0) {
        setHeightVariables(height);
      }
    };

    measureAndApply();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureAndApply) : null;
    observer?.observe(el);
    window.addEventListener('resize', measureAndApply);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureAndApply);
      setHeightVariables(0);
    };
  }, []);

  return ref;
}
