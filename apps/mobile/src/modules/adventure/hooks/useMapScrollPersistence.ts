import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdventureLevel } from '../model/types.js';

import { MAP_SCROLL_STORAGE_KEY } from '../services/mapScrollUtils.js';

export { MAP_SCROLL_STORAGE_KEY };
const SCROLL_THRESHOLD_PX = 300;

function getActiveNodeY(activeLevel: AdventureLevel | null): number | null {
  if (!activeLevel) return null;
  const node = document.querySelector(`[data-testid="level-node-${activeLevel.number}"]`);
  if (!node) return null;
  const rect = node.getBoundingClientRect();
  const target = rect.top + rect.height / 2 + window.scrollY - window.innerHeight / 2;
  return Math.max(0, target);
}

function useRestoreScroll(
  isLoaded: boolean,
  activeLevel: AdventureLevel | null,
  isSequenceActive: boolean,
  onPosition: (y: number) => void,
) {
  const isRestoredRef = useRef(false);

  useEffect(() => {
    if (!isLoaded || isRestoredRef.current) return;
    if (isSequenceActive) {
      isRestoredRef.current = true;
      return;
    }
    isRestoredRef.current = true;
    const saved = localStorage.getItem(MAP_SCROLL_STORAGE_KEY);
    if (saved !== null) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        window.scrollTo({ top: parsed, behavior: 'instant' });
        onPosition(parsed);
        return;
      }
    }
    const timer = setTimeout(() => {
      const targetY = getActiveNodeY(activeLevel);
      if (targetY !== null) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        onPosition(targetY);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [isLoaded, activeLevel, isSequenceActive, onPosition]);
}

function useTrackScroll(onScrollY: (y: number) => void) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleScroll = () => {
      const currentY = window.scrollY;
      onScrollY(currentY);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        localStorage.setItem(MAP_SCROLL_STORAGE_KEY, String(Math.round(currentY)));
      }, 150);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [onScrollY]);
}

export function useMapScrollPersistence(
  isLoaded: boolean,
  activeLevel: AdventureLevel | null,
  isSequenceActive = false,
) {
  const [scrollY, setScrollY] = useState(0);
  const [activeLevelY, setActiveLevelY] = useState<number | null>(null);

  const handleRestored = useCallback((y: number) => {
    setScrollY(y);
    setActiveLevelY(y);
  }, []);

  useRestoreScroll(isLoaded, activeLevel, isSequenceActive, handleRestored);
  useTrackScroll(setScrollY);

  const scrollToActiveLevel = useCallback(() => {
    const targetY = getActiveNodeY(activeLevel);
    if (targetY !== null) {
      setActiveLevelY(targetY);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, [activeLevel]);

  const currentActiveY = activeLevelY ?? getActiveNodeY(activeLevel);
  const isFarFromActive =
    currentActiveY !== null && Math.abs(scrollY - currentActiveY) > SCROLL_THRESHOLD_PX;
  const direction: 'up' | 'down' =
    currentActiveY !== null && scrollY < currentActiveY ? 'down' : 'up';

  return {
    isFarFromActive,
    direction,
    scrollToActiveLevel,
  };
}
