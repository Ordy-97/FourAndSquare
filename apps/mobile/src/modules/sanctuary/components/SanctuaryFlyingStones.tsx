import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { runStoneEscortAnimation } from '../services/stoneEscortAnimation.js';
import { CornerstoneIcon } from './CornerstoneIcon.js';
import styles from './SanctuaryBuildOverlay.module.scss';

export interface SanctuaryFlyingStonesProps {
  readonly chapterId: string;
  readonly count: number;
  readonly fromLevelNumber?: number;
  readonly isShortVersion?: boolean;
  readonly onLaunch?: () => void;
  readonly onStoneLand?: (index: number) => void;
  readonly onComplete?: () => void;
}

export function SanctuaryFlyingStones(props: SanctuaryFlyingStonesProps): ReactNode {
  const { chapterId, count, fromLevelNumber, isShortVersion, onLaunch, onStoneLand, onComplete } =
    props;
  const safeCount = Math.min(4, Math.max(1, count));
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const callbacksRef = useRef({ onLaunch, onStoneLand, onComplete });
  callbacksRef.current = { onLaunch, onStoneLand, onComplete };

  useEffect(() => {
    const stoneElements = refs.current.slice(0, safeCount);
    return runStoneEscortAnimation({
      chapterId,
      fromLevelNumber,
      isShortVersion,
      stoneElements,
      onLaunch: () => callbacksRef.current.onLaunch?.(),
      onStoneLand: (i) => callbacksRef.current.onStoneLand?.(i),
      onComplete: () => callbacksRef.current.onComplete?.(),
    });
  }, [chapterId, safeCount, fromLevelNumber, isShortVersion]);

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
