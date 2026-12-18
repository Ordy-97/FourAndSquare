import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import styles from './TerrainCarousel.module.scss';

interface TerrainMiniGridProps {
  readonly rows: number;
  readonly cols: number;
  readonly minSquareSize: number;
}

function buildMiniGridDots(rows: number, cols: number, span: number, dotPx: number): ReactNode[] {
  const dots: ReactNode[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const isCorner = (r === 0 || r === span) && (c === 0 || c === span);
      dots.push(
        <span
          key={`${r}-${c}`}
          style={{ width: dotPx, height: dotPx }}
          className={`${styles.miniDot} ${isCorner ? styles.miniDotAccent : ''}`}
        />,
      );
    }
  }
  return dots;
}

export function TerrainMiniGrid({ rows, cols, minSquareSize }: TerrainMiniGridProps): ReactNode {
  const maxDim = Math.max(rows, cols);
  const dotPx = maxDim >= 10 ? 2 : 2.5;
  const gapPx = 1.5;
  const padPx = 4;
  const span = Math.min(cols - 1, rows - 1, minSquareSize);
  const guideOffset = padPx + dotPx / 2;
  const guideSpan = Math.max(1, span) * (dotPx + gapPx);

  return (
    <Box className={styles.miniGridFrame} aria-hidden>
      <Box
        className={styles.miniGridDots}
        sx={{
          gridTemplateColumns: `repeat(${cols}, ${dotPx}px)`,
          gap: `${gapPx}px`,
          padding: `${padPx}px`,
        }}
      >
        {buildMiniGridDots(rows, cols, span, dotPx)}
        <span
          className={styles.miniSquareGuide}
          style={{ top: guideOffset, left: guideOffset, width: guideSpan, height: guideSpan }}
        />
      </Box>
    </Box>
  );
}
