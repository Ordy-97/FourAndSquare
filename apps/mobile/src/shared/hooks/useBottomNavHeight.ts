import { useCallback, useRef } from 'react';

const FLOATING_CTA_OFFSET_PX = 12;
const MAP_ANCHOR_OFFSET_PX = 66;
const MAP_CONTENT_PADDING_OFFSET_PX = 84;

function applyActiveHeights(height: number): void {
  const style = document.documentElement.style;
  const heightPx = `${height}px`;
  style.setProperty('--bottom-nav-actual-height', heightPx);
  style.setProperty('--bottom-nav-total-height', heightPx);
  style.setProperty('--floating-cta-bottom', `${height + FLOATING_CTA_OFFSET_PX}px`);
  style.setProperty('--map-anchor-bottom', `${height + MAP_ANCHOR_OFFSET_PX}px`);
  style.setProperty('--map-content-padding-bottom', `${height + MAP_CONTENT_PADDING_OFFSET_PX}px`);
}

function clearActiveHeights(): void {
  const style = document.documentElement.style;
  style.setProperty('--bottom-nav-actual-height', '0px');
  style.setProperty('--bottom-nav-total-height', '0px');
  style.removeProperty('--floating-cta-bottom');
  style.removeProperty('--map-anchor-bottom');
  style.removeProperty('--map-content-padding-bottom');
}

function setHeightVariables(height: number): void {
  if (typeof document === 'undefined') return;
  if (height > 0) {
    applyActiveHeights(height);
  } else {
    clearActiveHeights();
  }
}

function measureElementHeight(node: HTMLElement): void {
  const rect = node.getBoundingClientRect();
  const height = Math.round(rect.height);
  if (height > 0) {
    setHeightVariables(height);
  }
}

interface NavListeners {
  observer: ResizeObserver | null;
  handler: (() => void) | null;
}

function setupNavListeners(node: HTMLElement, onMeasure: () => void): NavListeners {
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onMeasure) : null;
  observer?.observe(node);

  window.addEventListener('resize', onMeasure);
  window.addEventListener('orientationchange', onMeasure);

  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(onMeasure);
  }

  return { observer, handler: onMeasure };
}

function removeNavListeners(listeners: NavListeners): void {
  listeners.observer?.disconnect();
  if (listeners.handler && typeof window !== 'undefined') {
    window.removeEventListener('resize', listeners.handler);
    window.removeEventListener('orientationchange', listeners.handler);
  }
}

export type BottomNavHeightRef = ((node: HTMLElement | null) => void) & {
  readonly current: HTMLElement | null;
};

export function useBottomNavHeight(): BottomNavHeightRef {
  const currentElementRef = useRef<HTMLElement | null>(null);
  const listenersRef = useRef<NavListeners>({ observer: null, handler: null });

  const callbackRef = useCallback((node: HTMLElement | null) => {
    removeNavListeners(listenersRef.current);
    currentElementRef.current = node;

    if (!node || typeof window === 'undefined') {
      setHeightVariables(0);
      return;
    }

    const measure = () => measureElementHeight(node);
    measure();
    listenersRef.current = setupNavListeners(node, measure);
  }, []);

  const refWithCurrent = callbackRef as unknown as BottomNavHeightRef;
  Object.defineProperty(refWithCurrent, 'current', {
    get: () => currentElementRef.current,
    configurable: true,
  });

  return refWithCurrent;
}
