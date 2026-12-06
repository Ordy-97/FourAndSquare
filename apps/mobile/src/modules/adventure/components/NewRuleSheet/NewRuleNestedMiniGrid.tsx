import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleNestedMiniGrid.module.scss';

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;
const CORAL_3X3 = [0, 3, 12] as const;
const INNER_1X1 = [6, 9, 10] as const;
const SHARED_BLUE = [5, 7, 13, 15] as const;

function resolveDotClass(idx: number): string {
  if (CORAL_3X3.includes(idx as (typeof CORAL_3X3)[number])) return styles.dotCoralOuter ?? '';
  if (INNER_1X1.includes(idx as (typeof INNER_1X1)[number])) return styles.dotBlueInner ?? '';
  if (SHARED_BLUE.includes(idx as (typeof SHARED_BLUE)[number])) return styles.dotBlueBig ?? '';
  return '';
}

export function NewRuleNestedMiniGrid(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant="nested_big_squares"
      className={styles.board}
    >
      {CELLS.map((idx) => (
        <span key={idx} className={`${styles.dot} ${resolveDotClass(idx)}`.trim()} />
      ))}
      <span className={styles.outer3x3}>
        <span className={`${styles.sizePill} ${styles.pillCoral}`}>3×3</span>
      </span>
      <span className={styles.inner1x1} />
      <span className={styles.big2x2}>
        <span className={`${styles.sizePill} ${styles.pillBlue}`}>2×2</span>
      </span>
    </Box>
  );
}
