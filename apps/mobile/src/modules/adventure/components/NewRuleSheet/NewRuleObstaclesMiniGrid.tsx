import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleObstaclesMiniGrid.module.scss';

const COORDS = [28, 72, 116] as const;

function ObstacleGridBackdrop(): ReactNode {
  return (
    <>
      {COORDS.map((c) => (
        <g key={c}>
          <line x1={28} y1={c} x2={116} y2={c} className={styles.gridLine} />
          <line x1={c} y1={28} x2={c} y2={116} className={styles.gridLine} />
        </g>
      ))}
      {COORDS.flatMap((y) =>
        COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3.2} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

export function NewRuleObstaclesMiniGrid(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant="obstacles"
      data-blocked-cross="true"
      className={styles.boardCard}
    >
      <svg viewBox="0 0 144 144" className={styles.svg}>
        <ObstacleGridBackdrop />
        <rect x={28} y={28} width={44} height={44} className={styles.impossibleRect} />
        <rect x={72} y={28} width={44} height={44} className={styles.validFill} />
        <rect x={72} y={28} width={44} height={44} className={styles.validStroke} />
        <g data-testid="minigrid-blocked-cross" className={styles.blockedGroup}>
          <circle cx={28} cy={28} r={6} className={styles.blockedDot} />
          <path d="M22 22 L34 34 M34 22 L22 34" className={styles.blockedArm} />
        </g>
        <circle cx={28} cy={28} r={11} className={styles.blockedRing} />
        <g className={styles.impossibleBadge}>
          <path d="M45 45 L55 55 M55 45 L45 55" className={styles.impossibleX} />
        </g>
        <circle cx={72} cy={28} r={7} className={styles.blueFixed} />
        <circle cx={72} cy={72} r={7} className={styles.blueFixed} />
        <circle cx={28} cy={72} r={7} className={styles.blueFixed} />
        <circle cx={116} cy={28} r={7} className={styles.blueStepOne} />
        <circle cx={116} cy={72} r={7} className={styles.blueStepTwo} />
        <circle cx={116} cy={72} r={11.5} className={styles.blueTapRing} />
      </svg>
    </Box>
  );
}
