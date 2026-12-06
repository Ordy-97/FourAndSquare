import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import styles from './NewRuleTimerMiniGrid.module.scss';

const X_COORDS = [40, 80, 120] as const;
const Y_COORDS = [56, 94, 132] as const;

function GridBackdrop(): ReactNode {
  return (
    <>
      {X_COORDS.map((x) => (
        <line key={`v-${x}`} x1={x} y1={56} x2={x} y2={132} className={styles.gridLine} />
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

function SprintHud(): ReactNode {
  return (
    <g data-testid="minigrid-sprint-timer">
      <rect x={28} y={12} width={104} height={24} rx={12} className={styles.hudPill} />
      <circle cx={42} cy={24} r={6} fill="none" className={styles.bluePill} />
      <path d="M42 20.5 V24.5 L44.5 26" fill="none" className={styles.bluePill} />
      <rect x={54} y={21} width={54} height={6} rx={3} className={styles.trackBar} />
      <rect x={54} y={21} width={54} height={6} rx={3} className={styles.sprintFill} />
      <path d="M114 24.5 L117.5 28 L124 20.5" className={styles.checkIcon} />
    </g>
  );
}

function ChronoTurnHud(): ReactNode {
  return (
    <g data-testid="minigrid-chrono-turn">
      <rect x={22} y={10} width={52} height={18} rx={9} className={styles.bluePill} />
      <circle cx={34} cy={19} r={4.5} className={styles.blueDot} />
      <rect x={44} y={17} width={22} height={4} rx={2} className={styles.trackBar} />
      <rect x={86} y={10} width={52} height={18} rx={9} className={styles.coralPill} />
      <circle cx={98} cy={19} r={4.5} className={styles.coralDot} />
      <rect x={108} y={17} width={22} height={4} rx={2} className={styles.trackBar} />
      <rect x={28} y={34} width={104} height={5} rx={2.5} className={styles.trackBar} />
      <rect x={28} y={34} width={104} height={5} rx={2.5} className={styles.turnFillBlue} />
      <rect x={28} y={34} width={104} height={5} rx={2.5} className={styles.turnFillCoral} />
    </g>
  );
}

export function NewRuleTimerMiniGrid({
  variant,
}: {
  readonly variant: 'sprint_timer' | 'chrono_turn';
}): ReactNode {
  const isSprint = variant === 'sprint_timer';
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant={variant}
      className={styles.boardCard}
    >
      <svg viewBox="0 0 160 160" className={styles.svg}>
        {isSprint ? <SprintHud /> : <ChronoTurnHud />}
        <GridBackdrop />
        <rect x={40} y={56} width={40} height={38} className={styles.squareFill} />
        <rect x={40} y={56} width={40} height={38} className={styles.squareStroke} />
        <circle cx={40} cy={56} r={6} className={styles.blueDot} />
        <circle cx={80} cy={56} r={6} className={styles.blueDot} />
        <circle cx={40} cy={94} r={6} className={styles.blueDot} />
        <circle cx={80} cy={94} r={6} className={styles.blueAnimDot} />
        {!isSprint && <circle cx={120} cy={94} r={6} className={styles.coralDot} />}
      </svg>
    </Box>
  );
}
