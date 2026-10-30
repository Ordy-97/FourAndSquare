import { isReducedMotionPreferred } from '../../board/index.js';
import { SEQUENCE_DURATIONS, SEQUENCE_EASING } from '../config/sequenceConfig.js';

interface AnimatePawnOptions {
  readonly fromLevel: number;
  readonly toLevel: number;
  readonly chapterUnlocked?: boolean;
  readonly onComplete: () => void;
}

function triggerNodeBounce(el: Element | null): void {
  if (!el || isReducedMotionPreferred()) return;
  el.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.2)' },
      { transform: 'scale(0.95)' },
      { transform: 'scale(1)' },
    ],
    { duration: 400, easing: 'ease-out' },
  );
}

function runPawnAnimation(
  pawn: Element,
  deltaX: number,
  deltaY: number,
  onFinish: () => void,
): () => void {
  const anim = pawn.animate(
    [
      { transform: 'translateX(-50%) translate(0px, 0px) scale(1)' },
      {
        transform: `translateX(-50%) translate(${deltaX * 0.5 + 12}px, ${deltaY * 0.45 - 20}px) scale(1.15)`,
      },
      { transform: `translateX(-50%) translate(${deltaX}px, ${deltaY}px) scale(1)` },
    ],
    {
      duration: SEQUENCE_DURATIONS.pawnStepMs,
      easing: SEQUENCE_EASING.pawn,
      fill: 'forwards',
    },
  );
  let done = false;
  const finishOnce = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    onFinish();
  };
  const timer = setTimeout(finishOnce, SEQUENCE_DURATIONS.pawnStepMs + 50);
  anim.onfinish = finishOnce;
  return () => {
    clearTimeout(timer);
    if (!done) {
      anim.cancel();
      finishOnce();
    }
  };
}

export function animatePawnMovement(options: AnimatePawnOptions): () => void {
  const { fromLevel, toLevel, chapterUnlocked, onComplete } = options;
  if (isReducedMotionPreferred()) {
    onComplete();
    return () => {};
  }
  const pawn = document.querySelector('[data-testid="player-pawn"]');
  const src = document.querySelector(`[data-testid="level-node-${fromLevel}"]`);
  const tgt = document.querySelector(`[data-testid="level-node-${toLevel}"]`);

  const isPawnAtSrc = Boolean(pawn && src?.parentElement?.contains(pawn));
  if (!pawn || !src || !tgt || !isPawnAtSrc) {
    triggerNodeBounce(tgt);
    onComplete();
    return () => {};
  }
  const deltaX = tgt.getBoundingClientRect().left - src.getBoundingClientRect().left;
  const deltaY = tgt.getBoundingClientRect().top - src.getBoundingClientRect().top;

  return runPawnAnimation(pawn, deltaX, deltaY, () => {
    triggerNodeBounce(tgt);
    if (chapterUnlocked) {
      triggerNodeBounce(document.querySelector('[data-testid="chapter-portal-unlocked"]'));
    }
    onComplete();
  });
}
