import { useCallback } from 'react';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { useCelebratePhase } from './useCelebratePhase.js';
import { useIlluminatePhase } from './useIlluminatePhase.js';

export function useResultSequence() {
  const store = useResultSequenceStore();
  const { progress: illuminateProgress } = useIlluminatePhase();
  useCelebratePhase();

  const skip = useCallback(() => {
    store.skip();
  }, [store]);

  const handleContinue = useCallback(() => {
    store.dispatch({ type: 'CONTINUE_CLICKED' });
  }, [store]);

  const openResultModal = useCallback(() => {
    store.dispatch({ type: 'OPEN_RESULT_MODAL' });
  }, [store]);

  return {
    phase: store.phase,
    context: store.context,
    displayedStars: store.displayedStars,
    displayedXp: store.displayedXp,
    displayedCoins: store.displayedCoins,
    displayedWinStreak: store.displayedWinStreak,
    topBarCoins: store.topBarCoins,
    topBarStars: store.topBarStars,
    isIlluminating: store.isIlluminating,
    isFlightActive: store.isFlightActive,
    isPawnMoving: store.isPawnMoving,
    illuminateProgress,
    startSequence: store.startSequence,
    skip,
    openResultModal,
    handleContinue,
    reset: store.reset,
  };
}
