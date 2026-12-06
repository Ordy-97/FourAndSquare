import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleObstaclesMiniGrid.module.scss';

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

function BlockedCrossDot(): ReactNode {
  return (
    <span className={styles.dotBlocked} data-testid="minigrid-blocked-cross">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="5" fill="var(--fas-mascot-inactive)" />
        <path
          d="M4 4 L16 16 M16 4 L4 16"
          stroke="var(--fas-mascot-inactive)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function renderCell(idx: number): ReactNode {
  if (idx === 0) return <BlockedCrossDot key={idx} />;
  if (idx === 8) return <span key={idx} className={`${styles.dot} ${styles.dotBlueBase}`} />;
  if (idx === 4 || idx === 5 || idx === 7) {
    return <span key={idx} className={`${styles.dot} ${styles.dotBlueStep}`} />;
  }
  return <span key={idx} className={styles.dot} />;
}

export function NewRuleObstaclesMiniGrid(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant="obstacles"
      data-blocked-cross="true"
      className={styles.board}
    >
      {CELLS.map(renderCell)}
      <span className={styles.impossibleBox}>
        <span className={styles.impossibleCross}>✕</span>
      </span>
      <span className={styles.bypassSquare} />
    </Box>
  );
}
