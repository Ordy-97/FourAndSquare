import { create } from 'zustand';
import { useEconomyStore } from '../../economy/index.js';
import type { SequenceContext, SequenceEvent, SequenceState } from '../model/sequenceTypes.js';
import { INITIAL_SEQUENCE_STATE, transitionSequence } from '../services/resultSequenceMachine.js';

export interface ResultSequenceStore extends SequenceState {
  readonly startSequence: (context: SequenceContext) => void;
  readonly dispatch: (event: SequenceEvent) => void;
  readonly skip: () => void;
  readonly reset: () => void;
}

function checkReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function syncEconomy(next: SequenceState): void {
  if (next.isFlightActive) {
    useEconomyStore.getState().setDisplayOverrides({
      coins: next.topBarCoins,
      stars: next.topBarStars,
    });
  } else {
    useEconomyStore.getState().setDisplayOverrides(null);
  }
}

export const useResultSequenceStore = create<ResultSequenceStore>((set, get) => ({
  ...INITIAL_SEQUENCE_STATE,

  startSequence: (context: SequenceContext) => {
    const reduced = checkReducedMotion();
    const next = transitionSequence(
      INITIAL_SEQUENCE_STATE,
      { type: 'START', context },
      { prefersReducedMotion: reduced },
    );
    syncEconomy(next);
    set(next);
  },

  dispatch: (event: SequenceEvent) => {
    const reduced = checkReducedMotion();
    const next = transitionSequence(get(), event, { prefersReducedMotion: reduced });
    syncEconomy(next);
    set(next);
  },

  skip: () => {
    const reduced = checkReducedMotion();
    const next = transitionSequence(get(), { type: 'SKIP' }, { prefersReducedMotion: reduced });
    syncEconomy(next);
    set(next);
  },

  reset: () => {
    syncEconomy(INITIAL_SEQUENCE_STATE);
    set(INITIAL_SEQUENCE_STATE);
  },
}));

if (typeof window !== 'undefined' && import.meta.env.DEV) {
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
