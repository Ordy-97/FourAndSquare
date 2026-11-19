import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { LevelConfig } from '@fourandsquare/game-core';
import { useTotalTimeCountdown } from './useTotalTimeCountdown.js';
import { MovesChip, TideChip, TotalTimeGroup } from './PlayConstraintChips.js';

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

  const hasTide = tideTurnsUntilNext != null;
  if (maxCoups <= 0 && totalTime <= 0 && !hasTide) return null;

  return (
    <Box data-testid="play-constraint-bar" sx={CONSTRAINT_BAR_SX}>
      {maxCoups > 0 && <MovesChip maxCoups={maxCoups} movesCount={movesCount} />}
      {totalTime > 0 && (
        <TotalTimeGroup remainingSec={remainingSec} showHourglassBonus={showHourglassBonus} />
      )}
      {hasTide && <TideChip turnsUntilNext={tideTurnsUntilNext} />}
    </Box>
  );
}
