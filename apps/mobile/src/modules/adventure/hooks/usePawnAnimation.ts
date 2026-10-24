import { useEffect } from 'react';
import { animatePawnMovement } from '../services/animatePawnMovement.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

export function usePawnAnimation(): void {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const isPawnMoving = useResultSequenceStore((s) => s.isPawnMoving);
  const dispatch = useResultSequenceStore((s) => s.dispatch);

  useEffect(() => {
    if (phase !== 'pawn' || !isPawnMoving || !context || !context.toLevelNumber) {
      if (phase === 'pawn') dispatch({ type: 'FINISH_PAWN' });
      return;
    }

    const cancel = animatePawnMovement({
      fromLevel: context.fromLevelNumber,
      toLevel: context.toLevelNumber,
      chapterUnlocked: context.chapterUnlocked,
      onComplete: () => dispatch({ type: 'FINISH_PAWN' }),
    });

    return cancel;
  }, [phase, isPawnMoving, context, dispatch]);
}
