import { useEffect } from 'react';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export interface ResultSequenceDebugInfo {
  readonly phase: string;
  readonly displayedXp: number;
  readonly displayedCoins: number;
  readonly displayedStars: number;
  readonly displayedWinStreak: number;
  readonly topBarCoins: number;
  readonly topBarStars: number;
}

declare global {
  interface Window {
    __FAS_SEQUENCE_DEBUG__?: {
      getState: () => ResultSequenceDebugInfo;
      skip: () => void;
      reset: () => void;
    };
  }
}

export function useResultSequenceDebug(): ResultSequenceDebugInfo {
  const phase = useResultSequenceStore((s) => s.phase);
  const displayedXp = useResultSequenceStore((s) => s.displayedXp);
  const displayedCoins = useResultSequenceStore((s) => s.displayedCoins);
  const displayedStars = useResultSequenceStore((s) => s.displayedStars);
  const displayedWinStreak = useResultSequenceStore((s) => s.displayedWinStreak);
  const topBarCoins = useResultSequenceStore((s) => s.topBarCoins);
  const topBarStars = useResultSequenceStore((s) => s.topBarStars);

  const info: ResultSequenceDebugInfo = {
    phase,
    displayedXp,
    displayedCoins,
    displayedStars,
    displayedWinStreak,
    topBarCoins,
    topBarStars,
  };

  useEffect(() => {
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      window.__FAS_SEQUENCE_DEBUG__ = {
        getState: () => {
          const s = useResultSequenceStore.getState();
          return {
            phase: s.phase,
            displayedXp: s.displayedXp,
            displayedCoins: s.displayedCoins,
            displayedStars: s.displayedStars,
            displayedWinStreak: s.displayedWinStreak,
            topBarCoins: s.topBarCoins,
            topBarStars: s.topBarStars,
          };
        },
        skip: () => useResultSequenceStore.getState().skip(),
        reset: () => useResultSequenceStore.getState().reset(),
      };
    }
  }, []);

  return info;
}
