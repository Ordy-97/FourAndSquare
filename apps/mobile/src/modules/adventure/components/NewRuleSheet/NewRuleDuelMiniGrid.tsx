import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleDuelMiniGrid.module.scss';

const X_COORDS = [40, 80, 120] as const;
const Y_COORDS = [54, 92, 130] as const;

function DuelBackdrop(): ReactNode {
  return (
    <>
      {X_COORDS.map((x) => (
        <line key={`v-${x}`} x1={x} y1={54} x2={x} y2={130} className={styles.gridLine} />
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

function RaceTargetScene(): ReactNode {
  return (
    <g data-testid="minigrid-race-target">
      <rect x={30} y={12} width={100} height={22} rx={11} className={styles.hudPill} />
      <rect x={44} y={18} width={10} height={10} rx={2} className={styles.blueFill} />
      <path d="M59 23 L62.5 26.5 L68 19.5" className={styles.checkIcon} />
      <rect x={84} y={18} width={10} height={10} rx={2} className={styles.coralFill} />
      <rect x={40} y={54} width={40} height={38} className={styles.blueFill} />
      <circle cx={40} cy={54} r={6} className={styles.blueDot} />
      <circle cx={80} cy={54} r={6} className={styles.blueDot} />
      <circle cx={40} cy={92} r={6} className={styles.blueDot} />
      <circle cx={80} cy={92} r={6} className={styles.raceFinishDot} />
      <circle cx={120} cy={92} r={6} className={styles.coralDot} />
      <circle cx={120} cy={130} r={6} className={styles.coralDot} />
    </g>
  );
}

function MaxSquaresScene(): ReactNode {
  return (
    <g data-testid="minigrid-max-squares">
      <rect x={30} y={12} width={100} height={22} rx={11} className={styles.hudPill} />
      <rect x={40} y={18} width={9} height={9} rx={2} className={styles.blueFill} />
      <rect x={53} y={18} width={9} height={9} rx={2} className={styles.blueFill} />
      <path d="M68 23 L71.5 26.5 L77 19.5" className={styles.checkIcon} />
      <rect x={102} y={18} width={9} height={9} rx={2} className={styles.coralFill} />
      <rect x={40} y={54} width={40} height={38} className={styles.blueFill} />
      <rect x={80} y={54} width={40} height={38} className={styles.blueFill} />
      <rect x={80} y={92} width={40} height={38} className={styles.coralFill} />
      <circle cx={40} cy={54} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={54} r={5.5} className={styles.blueDot} />
      <circle cx={120} cy={54} r={5.5} className={styles.blueDot} />
      <circle cx={80} cy={92} r={5.5} className={styles.blueDot} />
      <circle cx={120} cy={130} r={5.5} className={styles.coralDot} />
      <circle cx={80} cy={130} r={5.5} className={styles.coralDot} />
    </g>
  );
}

function NoConcedeScene(): ReactNode {
  return (
    <g data-testid="minigrid-no-concede">
      <rect x={36} y={12} width={88} height={22} rx={11} className={styles.hudPill} />
      <rect x={48} y={18} width={10} height={10} rx={2} className={styles.coralFill} />
      <path d="M48 28 L58 18" className={styles.coralFill} />
      <path d="M90 23.5 L94 27.5 L102 19.5" className={styles.checkIcon} />
      <rect x={40} y={54} width={40} height={38} className={styles.threatBox} />
      <circle cx={40} cy={54} r={6} className={styles.coralDot} />
      <circle cx={80} cy={54} r={6} className={styles.coralDot} />
      <circle cx={40} cy={92} r={6} className={styles.coralDot} />
      <circle cx={80} cy={92} r={6} className={styles.blockDot} />
      <circle cx={80} cy={92} r={10.5} className={styles.blockHalo} />
    </g>
  );
}

export function NewRuleDuelMiniGrid({
  variant,
}: {
  readonly variant: 'race_target' | 'max_squares' | 'no_concede';
}): ReactNode {
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant={variant}
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        <DuelBackdrop />
        {variant === 'race_target' && <RaceTargetScene />}
        {variant === 'max_squares' && <MaxSquaresScene />}
        {variant === 'no_concede' && <NoConcedeScene />}
      </svg>
    </Box>
  );
}
