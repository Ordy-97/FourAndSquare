import { useCallback, useEffect } from 'react';
import { launchFlyingTokens } from '../services/flyingTokens.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { useCelebratePhase } from './useCelebratePhase.js';
import { useIlluminatePhase } from './useIlluminatePhase.js';

export function useResultSequence() {
  const store = useResultSequenceStore();
  const { progress: illuminateProgress } = useIlluminatePhase();
  useCelebratePhase();

  useEffect(() => {
    if (store.phase !== 'flight') return;
    const cancel = launchFlyingTokens({
      onLanded: () => store.dispatch({ type: 'TOKENS_LANDED' }),
      onComplete: () => store.dispatch({ type: 'FINISH_FLIGHT' }),
    });
    return cancel;
  }, [store.phase, store.dispatch]);

  const skip = useCallback(() => {
    store.skip();
  }, [store]);

  const handleContinue = useCallback(() => {
    store.dispatch({ type: 'CONTINUE_CLICKED' });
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
    handleContinue,
    reset: store.reset,
  };
}
