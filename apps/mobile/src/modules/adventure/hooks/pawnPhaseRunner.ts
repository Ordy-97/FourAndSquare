import { isReducedMotionPreferred } from '../../board/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import { animatePawnMovement } from '../services/animatePawnMovement.js';
import {
  isElementInViewport,
  resolvePawnDest,
  scrollTargetIntoViewIfNeeded,
  scrollToTarget,
} from '../services/mapScrollUtils.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

function schedulePawnStep(
  context: SequenceContext,
  toLevel: number,
  isLocked: boolean,
  dispatch: Dispatch,
): () => void {
  if (context.advancePawn === false) {
    const delay = isReducedMotionPreferred() ? 0 : SEQUENCE_DURATIONS.pawnSettleDelayMs;
    const t = setTimeout(() => dispatch({ type: 'FINISH_PAWN' }), delay);
    return () => clearTimeout(t);
  }
  return animatePawnMovement({
    fromLevel: context.fromLevelNumber,
    toLevel,
    chapterUnlocked: !isLocked,
    onComplete: () => dispatch({ type: 'FINISH_PAWN' }),
  });
}

export function runPawnAfterReturnScroll(
  chapters: readonly Chapter[],
  isChapterUnlocked: (chapter: Chapter) => boolean,
  context: SequenceContext,
  dispatch: Dispatch,
): () => void {
  const toLevel = context.toLevelNumber ?? 0;
  const ch = chapters.find((c) => c.levels.some((l) => l.number === toLevel));
  const isLocked = Boolean(ch && !isChapterUnlocked(ch));
  const dest = resolvePawnDest(ch?.number, isLocked, toLevel);
  const src = context.fromLevelNumber
    ? document.querySelector(`[data-testid="level-node-${context.fromLevelNumber}"]`)
    : null;
  const offscreen = !isElementInViewport(src, 80) || !isElementInViewport(dest, 80);

  if (!isLocked) scrollToTarget(dest, true);
  else scrollTargetIntoViewIfNeeded(dest, true);

  let cancelMove: (() => void) | null = null;
  const start = () => {
    cancelMove = schedulePawnStep(context, toLevel, isLocked, dispatch);
  };
  if (!offscreen || isReducedMotionPreferred()) {
    start();
    return () => cancelMove?.();
  }
  const waitTimer = setTimeout(start, SEQUENCE_DURATIONS.pawnReturnScrollMs);
  return () => {
    clearTimeout(waitTimer);
    cancelMove?.();
  };
}
