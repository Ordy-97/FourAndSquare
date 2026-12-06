import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleNestedMiniGrid.module.scss';

const COORDS = [29, 63, 97, 131] as const;

function NestedGridBackdrop(): ReactNode {
  return (
    <>
      {COORDS.map((c) => (
        <g key={c}>
          <line x1={29} y1={c} x2={131} y2={c} className={styles.gridLine} />
          <line x1={c} y1={29} x2={c} y2={131} className={styles.gridLine} />
        </g>
      ))}
      {COORDS.flatMap((y) =>
        COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

export function NewRuleNestedMiniGrid(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant="nested_big_squares"
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        <NestedGridBackdrop />
        <rect x={29} y={29} width={102} height={102} className={styles.outerFill} />
        <rect x={29} y={29} width={102} height={102} className={styles.outerStroke} />
        <g className={styles.sizePillGroup}>
          <rect x={63} y={4} width={34} height={16} rx={8} className={styles.sizePillBg} />
          <text x={80} y={15} textAnchor="middle" className={styles.sizePillText}>
            3×3
          </text>
        </g>
        <circle cx={29} cy={29} r={6.5} className={styles.coralDot} />
        <circle cx={131} cy={29} r={6.5} className={styles.coralDot} />
        <circle cx={29} cy={131} r={6.5} className={styles.coralDot} />
        <circle cx={131} cy={131} r={6.5} className={styles.coralFourthDot} />
        <rect x={63} y={63} width={34} height={34} className={styles.innerFill} />
        <rect x={63} y={63} width={34} height={34} className={styles.innerStroke} />
        <circle cx={63} cy={63} r={6.5} className={styles.blueBaseDots} />
        <circle cx={97} cy={63} r={6.5} className={styles.blueBaseDots} />
        <circle cx={63} cy={97} r={6.5} className={styles.blueBaseDots} />
        <circle cx={97} cy={97} r={6.5} className={styles.blueCloseDot} />
        <circle cx={97} cy={97} r={11} className={styles.blueTapRing} />
      </svg>
    </Box>
  );
}
