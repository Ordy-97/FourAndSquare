import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleElementMiniGrid.module.scss';

const X_COORDS = [34, 80, 126] as const;
const Y_COORDS = [34, 80, 126] as const;

function ElementBackdrop(): ReactNode {
  return (
    <>
      {X_COORDS.map((x) => (
        <line key={`v-${x}`} x1={x} y1={34} x2={x} y2={126} className={styles.gridLine} />
      ))}
      {Y_COORDS.map((y) => (
        <line key={`h-${y}`} x1={34} y1={y} x2={126} y2={y} className={styles.gridLine} />
      ))}
      {Y_COORDS.flatMap((y) =>
        X_COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

function GoldenDotScene(): ReactNode {
  return (
    <g data-testid="minigrid-golden-dot">
      <rect x={34} y={34} width={46} height={46} className={styles.blueSq} />
      <text x={57} y={59} className={styles.goldBadgeText}>
        +2
      </text>
      <circle cx={34} cy={34} r={6} className={styles.blueDot} />
      <circle cx={80} cy={34} r={6} className={styles.blueDot} />
      <circle cx={34} cy={80} r={6} className={styles.blueDot} />
      <circle cx={80} cy={80} r={7} className={styles.goldDot} />
      <circle cx={80} cy={80} r={11.5} className={styles.goldRing} />
    </g>
  );
}

function IceScene(): ReactNode {
  return (
    <g data-testid="minigrid-ice">
      <rect x={34} y={34} width={92} height={92} className={styles.blueSq} />
      <polygon points="80,68 92,80 80,92 68,80" className={styles.iceDiamond} />
      <circle cx={80} cy={80} r={5.5} className={styles.iceDot} />
      <circle cx={34} cy={34} r={6} className={styles.blueDot} />
      <circle cx={126} cy={34} r={6} className={styles.blueDot} />
      <circle cx={34} cy={126} r={6} className={styles.blueDot} />
      <circle cx={126} cy={126} r={6} className={styles.blueDot} />
    </g>
  );
}

function TideScene(): ReactNode {
  return (
    <g data-testid="minigrid-tide">
      <rect x={26} y={26} width={108} height={108} rx={10} className={styles.tideWater} />
      <rect x={34} y={34} width={46} height={46} className={styles.blueSq} />
      <circle cx={34} cy={34} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={34} r={5.5} className={styles.blueDot} />
      <circle cx={34} cy={80} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={80} r={5.5} className={styles.blueDot} />
    </g>
  );
}

function NeutralScene(): ReactNode {
  return (
    <g data-testid="minigrid-neutral">
      <rect x={34} y={34} width={46} height={46} className={styles.blueSq} />
      <rect x={80} y={80} width={46} height={46} className={styles.coralSq} />
      <circle cx={34} cy={34} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={34} r={5.5} className={styles.blueDot} />
      <circle cx={34} cy={80} r={5.5} className={styles.blueDot} />
      <circle cx={126} cy={80} r={5.5} className={styles.coralDot} />
      <circle cx={80} cy={126} r={5.5} className={styles.coralDot} />
      <circle cx={126} cy={126} r={5.5} className={styles.coralDot} />
      <circle cx={80} cy={80} r={7.5} className={styles.neutralDot} />
    </g>
  );
}

export function NewRuleElementMiniGrid({
  variant,
}: {
  readonly variant: 'golden_dot' | 'ice' | 'tide' | 'neutral';
}): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant={variant}
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        <ElementBackdrop />
        {variant === 'golden_dot' && <GoldenDotScene />}
        {variant === 'ice' && <IceScene />}
        {variant === 'tide' && <TideScene />}
        {variant === 'neutral' && <NeutralScene />}
      </svg>
    </Box>
  );
}
