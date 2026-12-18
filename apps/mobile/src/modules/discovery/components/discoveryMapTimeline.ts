import { useEffect, useState } from 'react';
import { DISCOVERY_TIMINGS, type DiscoveryId } from '../config/discoveryConfig.js';
import { useDiscoveryStore } from '../hooks/useDiscoveryStore.js';
import type { ActiveDiscovery } from '../model/schema.js';

export function resolveDiscoveryDurations(id: DiscoveryId, reduced: boolean) {
  if (reduced) return { impactMs: 0, returnMs: 0, totalMs: DISCOVERY_TIMINGS.reducedHighlightMs };
  const scrollSettleMs = 340;
  if (id === 'firstStone') {
    const impactMs = scrollSettleMs + DISCOVERY_TIMINGS.firstStoneFlightMs;
    return { impactMs, returnMs: 0, totalMs: impactMs + DISCOVERY_TIMINGS.firstStoneSparkleMs };
  }
  if (id === 'firstMotif') {
    const impactMs = scrollSettleMs + DISCOVERY_TIMINGS.firstMotifFlightMs;
    return { impactMs, returnMs: 0, totalMs: impactMs + DISCOVERY_TIMINGS.firstMotifBounceMs };
  }
  if (id === 'streakFreeze') {
    const impactMs = DISCOVERY_TIMINGS.streakFreezeFlightMs;
    return { impactMs, returnMs: 0, totalMs: impactMs + DISCOVERY_TIMINGS.streakFreezeHoldMs };
  }
  return {
    impactMs: 0,
    returnMs: DISCOVERY_TIMINGS.sanctuaryGhostFocusMs,
    totalMs: DISCOVERY_TIMINGS.sanctuaryGhostMs,
  };
}

export function scrollDiscoveryTarget(discovery: ActiveDiscovery, reduced: boolean): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
  if (discovery.id === 'sanctuaryGhost' || discovery.id === 'firstStone') {
    const chNum = discovery.meta?.chapterNumber ?? 1;
    document
      .querySelector(`[data-testid="chapter-sanctuary-${chNum}"]`)
      ?.scrollIntoView({ behavior, block: 'center' });
  } else if (discovery.id === 'firstMotif') {
    window.scrollTo({ top: 0, behavior });
  }
}

export function scrollBackToActiveLevel(reduced: boolean): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
  const target =
    document.querySelector('[data-testid="player-pawn"]') ??
    document.querySelector('[data-testid="level-node-1"]');
  if (target) target.scrollIntoView({ behavior, block: 'center' });
  else window.scrollTo({ top: 0, behavior });
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useDiscoveryTimeline(
  discovery: ActiveDiscovery | null,
  onComplete: () => void,
): { readonly impactReady: boolean; readonly isReturning: boolean; readonly reduced: boolean } {
  const impactReady = useDiscoveryStore((s) => s.isImpactReady);
  const [isReturning, setIsReturning] = useState(false);
  const reduced = isReducedMotion();

  useEffect(() => {
    setIsReturning(false);
    if (!discovery) return;
    const setReady = (ready: boolean) => useDiscoveryStore.setState({ isImpactReady: ready });
    const scrollTimer = setTimeout(() => scrollDiscoveryTarget(discovery, reduced), 20);
    const { impactMs, returnMs, totalMs } = resolveDiscoveryDurations(discovery.id, reduced);
    const impactTimer = impactMs > 0 ? setTimeout(() => setReady(true), impactMs) : null;
    if (impactMs === 0) setReady(true);
    const returnTimer =
      returnMs > 0
        ? setTimeout(() => {
            setIsReturning(true);
            scrollBackToActiveLevel(reduced);
          }, returnMs)
        : null;
    const doneTimer = setTimeout(onComplete, totalMs);
    return () => {
      clearTimeout(scrollTimer);
      if (impactTimer) clearTimeout(impactTimer);
      if (returnTimer) clearTimeout(returnTimer);
      clearTimeout(doneTimer);
    };
  }, [discovery, reduced, onComplete]);

  return { impactReady, isReturning, reduced };
}
