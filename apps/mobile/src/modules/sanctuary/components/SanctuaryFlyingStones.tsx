import { useEffect, useRef, type MutableRefObject, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { runStoneEscortAnimation } from '../services/stoneEscortAnimation.js';
import { clamp, measureEscortCoords } from '../services/stoneEscortMeasure.js';
import { CornerstoneIcon } from './CornerstoneIcon.js';
import styles from './SanctuaryBuildOverlay.module.scss';

export interface SanctuaryFlyingStonesProps {
  readonly chapterId: string;
  readonly count: number;
  readonly fromLevelNumber?: number;
  readonly isShortVersion?: boolean;
  readonly holdOnly?: boolean;
  readonly onLaunch?: () => void;
  readonly onStoneLand?: (index: number) => void;
  readonly onComplete?: () => void;
}

function positionHoldStones(
  elements: readonly (HTMLSpanElement | null)[],
  chapterId: string,
  fromLevelNumber?: number,
): void {
  const coords = measureEscortCoords({
    chapterId,
    fromLevelNumber,
    stoneElements: elements,
    onComplete: () => undefined,
  });
  if (!coords) return;
  const minSy = 105;
  const maxSy = Math.max(minSy + 40, window.innerHeight - 130);
  for (let i = 0; i < coords.count; i += 1) {
    const el = elements[i];
    if (!el) continue;
    const sx = coords.startDocX + (i - (coords.count - 1) / 2) * 38;
    const sy = clamp(coords.startDocY + (i % 2 === 0 ? 4 : -6) - window.scrollY, minSy, maxSy);
    el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(1)`;
    el.style.opacity = '1';
  }
}

function useStoneEscortEffect(p: {
  readonly refs: MutableRefObject<(HTMLSpanElement | null)[]>;
  readonly callbacksRef: MutableRefObject<{
    onLaunch?: () => void;
    onStoneLand?: (index: number) => void;
    onComplete?: () => void;
  }>;
  readonly chapterId: string;
  readonly safeCount: number;
  readonly fromLevelNumber?: number;
  readonly isShortVersion?: boolean;
  readonly holdOnly: boolean;
}) {
  const { refs, callbacksRef, chapterId, safeCount, fromLevelNumber, isShortVersion, holdOnly } = p;
  useEffect(() => {
    const stoneElements = refs.current.slice(0, safeCount);
    if (holdOnly) {
      positionHoldStones(stoneElements, chapterId, fromLevelNumber);
      return undefined;
    }
    return runStoneEscortAnimation({
      chapterId,
      fromLevelNumber,
      isShortVersion,
      stoneElements,
      onLaunch: () => callbacksRef.current.onLaunch?.(),
      onStoneLand: (i) => callbacksRef.current.onStoneLand?.(i),
      onComplete: () => callbacksRef.current.onComplete?.(),
    });
  }, [refs, callbacksRef, chapterId, safeCount, fromLevelNumber, isShortVersion, holdOnly]);
}

export function SanctuaryFlyingStones(props: SanctuaryFlyingStonesProps): ReactNode {
  const {
    chapterId,
    count,
    fromLevelNumber,
    isShortVersion,
    holdOnly = false,
    onLaunch,
    onStoneLand,
    onComplete,
  } = props;
  const safeCount = Math.min(4, Math.max(1, count));
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const callbacksRef = useRef({ onLaunch, onStoneLand, onComplete });
  callbacksRef.current = { onLaunch, onStoneLand, onComplete };
  useStoneEscortEffect({
    refs,
    callbacksRef,
    chapterId,
    safeCount,
    fromLevelNumber,
    isShortVersion,
    holdOnly,
  });

  const nodes = Array.from({ length: safeCount }, (_, i) => (
    <span
      key={i}
      ref={(el) => {
        refs.current[i] = el;
      }}
      aria-hidden="true"
      data-testid={`build-stone-token-${i}`}
      className={styles.stoneToken}
    >
      <CornerstoneIcon size={34} halo />
    </span>
  ));

  if (typeof document === 'undefined') return <>{nodes}</>;
  return createPortal(<>{nodes}</>, document.body);
}
