import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { SANCTUARY_BUILD_EASING, SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import { CornerstoneIcon } from './CornerstoneIcon.js';
import styles from './SanctuaryBuildOverlay.module.scss';

interface StoneFlightGeom {
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
  readonly arcX: number;
  readonly arcY: number;
}

const STONE_DELAY_CLS = ['', styles.stoneDelay1, styles.stoneDelay2, styles.stoneDelay3] as const;

function measureStonesTarget(chapterId: string, safeCount: number): readonly StoneFlightGeom[] {
  if (typeof window === 'undefined' || typeof document === 'undefined') return [];
  const rect = document.querySelector(`[data-chapter-id="${chapterId}"]`)?.getBoundingClientRect();
  const endX = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
  const endY = rect ? rect.top + rect.height * 0.42 : window.innerHeight * 0.5;
  return Array.from({ length: safeCount }, (_, i) => {
    const spreadX = (i - (safeCount - 1) / 2) * 34;
    const startX = endX - 28 + spreadX;
    const startY = Math.max(88, endY - 175);
    const dx = endX + spreadX * 0.35 - startX;
    const dy = endY - startY;
    return {
      startX,
      startY,
      dx,
      dy,
      arcX: dx * 0.35 - 12,
      arcY: dy * 0.3 - 38,
    };
  });
}

function toFlightCssStyle(g: StoneFlightGeom): CSSProperties {
  return {
    left: `${g.startX}px`,
    top: `${g.startY}px`,
    '--dx': `${g.dx}px`,
    '--dy': `${g.dy}px`,
    '--arc-x': `${g.arcX}px`,
    '--arc-y': `${g.arcY}px`,
    '--fly-ms': `${SANCTUARY_BUILD_TIMINGS.stonesFlyMs}ms`,
    '--fly-ease': SANCTUARY_BUILD_EASING.flyX,
  } as CSSProperties;
}

export function SanctuaryFlyingStones({
  chapterId,
  count,
}: {
  readonly chapterId: string;
  readonly count: number;
}): ReactNode {
  const safeCount = Math.min(4, Math.max(1, count));
  const [geoms, setGeoms] = useState<readonly StoneFlightGeom[]>([]);

  useLayoutEffect(() => {
    setGeoms(measureStonesTarget(chapterId, safeCount));
  }, [chapterId, safeCount]);

  return (
    <>
      {geoms.map((g, i) => (
        <span
          key={i}
          aria-hidden="true"
          data-testid={`build-stone-token-${i}`}
          className={`${styles.stoneToken ?? ''} ${STONE_DELAY_CLS[i] ?? ''}`.trim()}
          style={toFlightCssStyle(g)}
        >
          <CornerstoneIcon size={26} halo />
        </span>
      ))}
    </>
  );
}
