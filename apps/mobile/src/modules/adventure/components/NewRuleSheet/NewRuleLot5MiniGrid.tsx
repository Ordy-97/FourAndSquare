import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleShapeMiniGrid.module.scss';

const RECT_COLS = [52, 80, 108] as const;
const RECT_ROWS = [26, 54, 82, 110, 138] as const;
const SIZES_COORDS = [35, 65, 95, 125] as const;

function RectangularGridScene(): ReactNode {
  return (
    <g data-testid="minigrid-rectangular-grid">
      {RECT_COLS.map((x) => (
        <line key={`c-${x}`} x1={x} y1={26} x2={x} y2={138} className={styles.gridLine} />
      ))}
      {RECT_ROWS.map((y) => (
        <line key={`r-${y}`} x1={52} y1={y} x2={108} y2={y} className={styles.gridLine} />
      ))}
      {RECT_ROWS.flatMap((y) =>
        RECT_COLS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} className={styles.baseDot} />
        )),
      )}
      <rect x={52} y={54} width={28} height={28} className={styles.blueSq} />
      <circle cx={52} cy={54} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={54} r={5.5} className={styles.blueDot} />
      <circle cx={52} cy={82} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={82} r={6.5} className={styles.blueFinishDot} />
      <rect x={114} y={14} width={34} height={16} rx={8} className={styles.badgePill} />
      <text x={131} y={22} className={styles.badgeText}>
        7×4
      </text>
    </g>
  );
}

function SquareSizesScene(): ReactNode {
  return (
    <g data-testid="minigrid-square-sizes">
      {SIZES_COORDS.map((c) => (
        <g key={c}>
          <line x1={c} y1={35} x2={c} y2={125} className={styles.gridLine} />
          <line x1={35} y1={c} x2={125} y2={c} className={styles.gridLine} />
        </g>
      ))}
      {SIZES_COORDS.flatMap((y) =>
        SIZES_COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className={styles.baseDot} />
        )),
      )}
      <rect x={35} y={35} width={60} height={60} className={styles.blueSq} />
      <circle cx={35} cy={35} r={5.5} className={styles.blueDot} />
      <circle cx={95} cy={35} r={5.5} className={styles.blueDot} />
      <circle cx={35} cy={95} r={5.5} className={styles.blueDot} />
      <circle cx={95} cy={95} r={6.5} className={styles.blueFinishDot} />
      <rect x={92} y={14} width={44} height={16} rx={8} className={styles.badgePill} />
      <text x={114} y={22} className={styles.badgeText}>
        2×2+
      </text>
    </g>
  );
}

export function NewRuleLot5MiniGrid({
  variant,
}: {
  readonly variant: 'rectangular_grid' | 'square_sizes';
}): ReactNode {
  return (
    <Box className={styles.frame} data-testid="new-rule-minigrid" data-variant={variant}>
      <svg viewBox="0 0 160 160" width="144" height="144" aria-hidden="true">
        {variant === 'rectangular_grid' ? <RectangularGridScene /> : <SquareSizesScene />}
      </svg>
    </Box>
  );
}
