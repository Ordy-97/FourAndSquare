import { useCallback } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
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
    const build = isFeatureEnabled('sanctuaries')
      ? useSanctuaryStore.getState().pendingBuilds[0]
      : undefined;
    store.dispatch({ type: 'CONTINUE_CLICKED', build });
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
