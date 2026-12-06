import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleMoveLimitMiniGrid.module.scss';

const X_COORDS = [40, 80, 120] as const;
const Y_COORDS = [52, 92, 132] as const;

function MoveCounterHud(): ReactNode {
  return (
    <g data-testid="minigrid-move-counter">
      <rect x={44} y={8} width={72} height={22} rx={11} className={styles.hudPill} />
      <circle cx={62} cy={19} r={4.5} className={styles.pipOne} />
      <circle cx={77} cy={19} r={4.5} className={styles.pipTwo} />
      <circle cx={92} cy={19} r={4.5} className={styles.pipThree} />
      <path d="M101 19.5 L104.5 23 L111 15.5" className={styles.hudCheck} />
    </g>
  );
}

function MoveGridBackdrop(): ReactNode {
  return (
    <>
      {X_COORDS.map((x) => (
        <line key={`v-${x}`} x1={x} y1={52} x2={x} y2={132} className={styles.gridLine} />
      ))}
      {Y_COORDS.map((y) => (
        <line key={`h-${y}`} x1={40} y1={y} x2={120} y2={y} className={styles.gridLine} />
      ))}
      {Y_COORDS.flatMap((y) =>
        X_COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

export function NewRuleMoveLimitMiniGrid(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant="move_limit"
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        <MoveCounterHud />
        <MoveGridBackdrop />
        <rect x={40} y={52} width={40} height={40} className={styles.squareFill} />
        <rect x={40} y={52} width={40} height={40} className={styles.squareStroke} />
        <circle cx={40} cy={52} r={7} className={styles.blueFixed} />
        <circle cx={80} cy={52} r={7} className={styles.moveOneDot} />
        <circle cx={40} cy={92} r={7} className={styles.moveTwoDot} />
        <circle cx={80} cy={92} r={7} className={styles.moveThreeDot} />
        <circle cx={80} cy={92} r={11.5} className={styles.finalTapRing} />
      </svg>
    </Box>
  );
}
