import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { LevelConfig } from '@fourandsquare/game-core';
import { computeLevelPhase } from '@fourandsquare/game-core';
import { useTotalTimeCountdown } from './useTotalTimeCountdown.js';
import { MovesChip, PhaseChip, TideChip, TotalTimeGroup } from './PlayConstraintChips.js';

export interface PlayConstraintBarProps {
  readonly config: LevelConfig;
  readonly movesCount: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly showHourglassBonus?: boolean;
  readonly tideTurnsUntilNext?: number | null;
  readonly hideCoupsAndTime?: boolean;
  readonly onTimeUp?: () => void;
}

const CONSTRAINT_BAR_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1.5,
  py: 0.5,
  width: '100%',
} as const;

interface ChipsProps {
  readonly maxCoups: number;
  readonly movesCount: number;
  readonly totalTime: number;
  readonly remainingSec: number;
  readonly showHourglassBonus?: boolean;
  readonly tideTurnsUntilNext?: number | null;
  readonly phaseNumber?: number;
}

function ConstraintChips(props: ChipsProps): ReactNode {
  return (
    <>
      {props.maxCoups > 0 && <MovesChip maxCoups={props.maxCoups} movesCount={props.movesCount} />}
      {props.totalTime > 0 && (
        <TotalTimeGroup
          remainingSec={props.remainingSec}
          showHourglassBonus={props.showHourglassBonus}
        />
      )}
      {props.tideTurnsUntilNext != null && <TideChip turnsUntilNext={props.tideTurnsUntilNext} />}
      {props.phaseNumber != null && <PhaseChip phaseNumber={props.phaseNumber} />}
    </>
  );
}

function hasAnyConstraint(
  maxCoups: number,
  totalTime: number,
  tideTurnsUntilNext?: number | null,
  hasPhase?: boolean,
): boolean {
  return maxCoups > 0 || totalTime > 0 || tideTurnsUntilNext != null || Boolean(hasPhase);
}

export function PlayConstraintBar(props: PlayConstraintBarProps): ReactNode {
  const { config, movesCount, isGameOver, onTimeUp, tideTurnsUntilNext, hideCoupsAndTime } = props;
  const maxCoups = hideCoupsAndTime ? 0 : (config.coups ?? 0);
  const totalTime = hideCoupsAndTime ? 0 : (config.totalTime ?? 0);
  const remainingSec = useTotalTimeCountdown({
    totalTime,
    isGameOver,
    paused: props.paused,
    addedSeconds: props.addedSeconds ?? 0,
    onTimeUp,
  });

  const phaseInfo = computeLevelPhase(config, movesCount + 1);
  if (!hasAnyConstraint(maxCoups, totalTime, tideTurnsUntilNext, Boolean(phaseInfo))) return null;

  return (
    <Box data-testid="play-constraint-bar" sx={CONSTRAINT_BAR_SX}>
      <ConstraintChips
        maxCoups={maxCoups}
        movesCount={movesCount}
        totalTime={totalTime}
        remainingSec={remainingSec}
        showHourglassBonus={props.showHourglassBonus}
        tideTurnsUntilNext={tideTurnsUntilNext}
        phaseNumber={phaseInfo?.phaseNumber}
      />
    </Box>
  );
}
