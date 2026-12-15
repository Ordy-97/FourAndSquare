import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import styles from './TerrainCarousel.module.scss';

interface TerrainMiniGridProps {
  readonly rows: number;
  readonly cols: number;
  readonly minSquareSize: number;
}

const PREVIEW_CAP = 7;

export function TerrainMiniGrid({ rows, cols, minSquareSize }: TerrainMiniGridProps): ReactNode {
  const displayCols = Math.min(cols, PREVIEW_CAP);
  const displayRows = Math.min(rows, PREVIEW_CAP);
  const highlightSpan = Math.min(displayCols, displayRows, minSquareSize + 1);
  const dots: ReactNode[] = [];

  for (let r = 0; r < displayRows; r += 1) {
    for (let c = 0; c < displayCols; c += 1) {
      const isCorner = (r === 0 || r === highlightSpan - 1) && (c === 0 || c === highlightSpan - 1);
      dots.push(
        <span
          key={`${r}-${c}`}
          className={`${styles.miniDot} ${isCorner ? styles.miniDotAccent : ''}`}
        />,
      );
    }
  }

  return (
    <Box className={styles.miniGridFrame} aria-hidden>
      <Box
        className={styles.miniGridDots}
        sx={{ gridTemplateColumns: `repeat(${displayCols}, 3px)` }}
      >
        {dots}
      </Box>
    </Box>
  );
}
