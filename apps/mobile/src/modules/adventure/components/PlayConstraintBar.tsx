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

export function PlayConstraintBar(props: PlayConstraintBarProps): ReactNode {
  const {
    config,
    movesCount,
    isGameOver,
    onTimeUp,
    addedSeconds = 0,
    showHourglassBonus,
    tideTurnsUntilNext,
  } = props;
  const maxCoups = config.coups ?? 0;
  const totalTime = config.totalTime ?? 0;
  const remainingSec = useTotalTimeCountdown({
    totalTime,
    isGameOver,
    paused: props.paused,
    addedSeconds,
    onTimeUp,
  });

  const phaseInfo = computeLevelPhase(config, movesCount + 1);
  const isVisible =
    maxCoups > 0 || totalTime > 0 || tideTurnsUntilNext != null || Boolean(phaseInfo);
  if (!isVisible) return null;

  return (
    <Box data-testid="play-constraint-bar" sx={CONSTRAINT_BAR_SX}>
      <ConstraintChips
        maxCoups={maxCoups}
        movesCount={movesCount}
        totalTime={totalTime}
        remainingSec={remainingSec}
        showHourglassBonus={showHourglassBonus}
        tideTurnsUntilNext={tideTurnsUntilNext}
        phaseNumber={phaseInfo?.phaseNumber}
      />
    </Box>
  );
}
