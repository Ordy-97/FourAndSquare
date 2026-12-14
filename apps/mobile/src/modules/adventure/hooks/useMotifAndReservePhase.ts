import { useEffect, useState } from 'react';
import { isReducedMotionPreferred } from '../../board/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequencePhase } from '../model/sequenceTypes.js';
import { resolveSanctuaryPostFlight } from '../services/sanctuaryFlightResolver.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

export function useMotifPhase(isReady: boolean, phase: SequencePhase, dispatch: Dispatch): void {
  useEffect(() => {
    if (!isReady || phase !== 'motif') return;
    if (isReducedMotionPreferred()) {
      dispatch({ type: 'FINISH_MOTIF', ...resolveSanctuaryPostFlight(false) });
      return;
    }
    const impactTimer = setTimeout(
      () => dispatch({ type: 'MOTIF_IMPACT' }),
      SEQUENCE_DURATIONS.motifFlightMs,
    );
    const doneTimer = setTimeout(
      () => dispatch({ type: 'FINISH_MOTIF', ...resolveSanctuaryPostFlight(false) }),
      SEQUENCE_DURATIONS.motifFlightMs + SEQUENCE_DURATIONS.motifAbsorbMs,
    );
    return () => {
      clearTimeout(impactTimer);
      clearTimeout(doneTimer);
    };
  }, [isReady, phase, dispatch]);
}

export function useReserveToastNotice(
  isReady: boolean,
  phase: SequencePhase,
  reserveCount?: number,
) {
  const [reserveNotice, setReserveNotice] = useState<number | null>(null);
  useEffect(() => {
    if (!isReady || !reserveCount || reserveCount <= 0) return;
    if (phase !== 'pawn' && phase !== 'done') return;
    setReserveNotice(reserveCount);
    useSanctuaryStore.getState().clearLastCreditSummary();
    const t = setTimeout(() => setReserveNotice(null), 2600);
    return () => clearTimeout(t);
  }, [isReady, phase, reserveCount]);
  return reserveNotice;
}
