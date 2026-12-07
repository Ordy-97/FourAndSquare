import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleShapeMiniGrid.module.scss';

const COORDS_3X3 = [40, 80, 120] as const;
const COORDS_4X4 = [35, 65, 95, 125] as const;

function Grid({ coords }: { readonly coords: readonly number[] }): ReactNode {
  const min = coords[0] ?? 40;
  const max = coords[coords.length - 1] ?? 120;
  return (
    <>
      {coords.map((c) => (
        <g key={c}>
          <line x1={c} y1={min} x2={c} y2={max} className={styles.gridLine} />
          <line x1={min} y1={c} x2={max} y2={c} className={styles.gridLine} />
        </g>
      ))}
      {coords.flatMap((y) =>
        coords.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

function TiltedScene(): ReactNode {
  return (
    <g data-testid="minigrid-shape-tilted">
      <Grid coords={COORDS_3X3} />
      <polygon points="80,40 120,80 80,120 40,80" className={styles.tiltedSq} />
      <circle cx={80} cy={40} r={6} className={styles.blueDot} />
      <circle cx={120} cy={80} r={6} className={styles.blueDot} />
      <circle cx={40} cy={80} r={6} className={styles.blueDot} />
      <circle cx={80} cy={120} r={10} className={styles.tiltedTargetRing} />
      <circle cx={80} cy={120} r={6} className={styles.tiltedFinishDot} />
      <circle cx={128} cy={22} r={9} className={styles.tiltedBadgeBg} />
      <path d="M124 22.5 L127 25.5 L133 19" className={styles.tiltedBadgeCheck} />
    </g>
  );
}

function Size3Scene(): ReactNode {
  return (
    <g data-testid="minigrid-shape-size3">
      <Grid coords={COORDS_4X4} />
      <rect x={35} y={35} width={90} height={90} className={styles.blueSq} />
      <circle cx={35} cy={35} r={6} className={styles.blueDot} />
      <circle cx={125} cy={35} r={6} className={styles.blueDot} />
      <circle cx={35} cy={125} r={6} className={styles.blueDot} />
      <circle cx={125} cy={125} r={6} className={styles.blueFinishDot} />
      <rect x={92} y={14} width={36} height={16} rx={8} className={styles.badgePill} />
      <text x={110} y={22} className={styles.badgeText}>
        3×3
      </text>
    </g>
  );
}

function DoubleSquareScene(): ReactNode {
  return (
    <g data-testid="minigrid-double-square">
      <Grid coords={COORDS_3X3} />
      <rect x={40} y={40} width={40} height={40} className={styles.blueSq} />
      <rect x={80} y={40} width={40} height={40} className={styles.blueSq} />
      <circle cx={40} cy={40} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={40} r={5.5} className={styles.blueDot} />
      <circle cx={120} cy={40} r={5.5} className={styles.blueDot} />
      <circle cx={40} cy={80} r={5.5} className={styles.blueDot} />
      <circle cx={120} cy={80} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={80} r={6.5} className={styles.blueFinishDot} />
      <rect x={64} y={134} width={32} height={16} rx={8} className={styles.badgePill} />
      <text x={80} y={142} className={styles.badgeText}>
        ×2
      </text>
    </g>
  );
}

function SurviveScene(): ReactNode {
  return (
    <g data-testid="minigrid-survive">
      <Grid coords={[40, 80, 120]} />
      <rect x={36} y={10} width={88} height={20} rx={10} className={styles.hudPill} />
      <circle cx={52} cy={20} r={4.5} className={styles.survivePip} />
      <circle cx={68} cy={20} r={4.5} className={styles.survivePip} />
      <circle cx={84} cy={20} r={4.5} className={styles.survivePip} />
      <path d="M98 20.5 L102 24.5 L110 16" className={styles.checkIcon} />
      <circle cx={40} cy={40} r={6} className={styles.coralDot} />
      <circle cx={80} cy={40} r={6} className={styles.coralDot} />
      <circle cx={40} cy={80} r={6} className={styles.coralDot} />
      <circle cx={80} cy={80} r={6} className={styles.blueFinishDot} />
    </g>
  );
}

function BonusesScene(): ReactNode {
  return (
    <g data-testid="minigrid-bonuses">
      <Grid coords={[40, 80, 120]} />
      <rect x={40} y={40} width={40} height={40} className={styles.blueSq} />
      <circle cx={40} cy={40} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={40} r={5.5} className={styles.blueDot} />
      <circle cx={40} cy={80} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={80} r={6} className={styles.blueFinishDot} />
      <circle cx={80} cy={80} r={10.5} className={styles.hintRing} />
      <rect x={44} y={132} width={72} height={18} rx={9} className={styles.hudPill} />
      <circle cx={62} cy={141} r={5} className={styles.bonusBtn} />
      <circle cx={80} cy={141} r={5} className={styles.blueDot} />
      <circle cx={98} cy={141} r={5} className={styles.blueDot} />
    </g>
  );
}

export type ShapeOrOtherVariant =
  'shape_tilted' | 'shape_size3' | 'double_square' | 'survive' | 'bonuses';

export function NewRuleShapeMiniGrid({
  variant,
}: {
  readonly variant: ShapeOrOtherVariant;
}): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant={variant}
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        {variant === 'shape_tilted' && <TiltedScene />}
        {variant === 'shape_size3' && <Size3Scene />}
        {variant === 'double_square' && <DoubleSquareScene />}
        {variant === 'survive' && <SurviveScene />}
        {variant === 'bonuses' && <BonusesScene />}
      </svg>
    </Box>
  );
}
