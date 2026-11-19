import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import type { LevelConfig } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useTotalTimeCountdown } from './useTotalTimeCountdown.js';

export interface PlayConstraintBarProps {
  readonly config: LevelConfig;
  readonly movesCount: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly showHourglassBonus?: boolean;
  readonly onTimeUp?: () => void;
}

function MovesChip({
  maxCoups,
  movesCount,
}: {
  readonly maxCoups: number;
  readonly movesCount: number;
}): ReactNode {
  const { t } = useTranslation();
  const remaining = Math.max(0, maxCoups - movesCount);
  const isAlert = remaining <= 2;

  return (
    <Chip
      icon={<TouchAppOutlinedIcon />}
      color={isAlert ? 'error' : 'default'}
      variant={isAlert ? 'filled' : 'outlined'}
      size="small"
      data-testid="moves-counter"
      label={t('adventure.play.movesCount', { count: remaining, max: maxCoups })}
      sx={{ fontWeight: 700 }}
    />
  );
}

function TimeChip({ remainingSec }: { readonly remainingSec: number }): ReactNode {
  const { t } = useTranslation();
  const isAlert = remainingSec <= 10;

  return (
    <Chip
      icon={<TimerOutlinedIcon />}
      color={isAlert ? 'error' : 'default'}
      variant={isAlert ? 'filled' : 'outlined'}
      size="small"
      data-testid="total-time-counter"
      label={t('adventure.play.totalTime', { time: `${remainingSec} s` })}
      sx={{ fontWeight: 700 }}
    />
  );
}

function TotalTimeGroup({
  remainingSec,
  showHourglassBonus,
}: {
  readonly remainingSec: number;
  readonly showHourglassBonus?: boolean;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <TimeChip remainingSec={remainingSec} />
      {showHourglassBonus && (
        <Chip
          label="+10 s"
          color="success"
          size="small"
          data-testid="hourglass-bonus-feedback"
          sx={{ fontWeight: 700 }}
        />
      )}
    </Box>
  );
}

export function PlayConstraintBar(props: PlayConstraintBarProps): ReactNode {
  const { config, movesCount, isGameOver, onTimeUp, addedSeconds = 0, showHourglassBonus } = props;
  const maxCoups = config.coups ?? 0;
  const totalTime = config.totalTime ?? 0;
  const remainingSec = useTotalTimeCountdown({
    totalTime,
    isGameOver,
    paused: props.paused,
    addedSeconds,
    onTimeUp,
  });

  if (maxCoups <= 0 && totalTime <= 0) return null;

  return (
    <Box
      data-testid="play-constraint-bar"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: 0.5,
        width: '100%',
      }}
    >
      {maxCoups > 0 && <MovesChip maxCoups={maxCoups} movesCount={movesCount} />}
      {totalTime > 0 && (
        <TotalTimeGroup remainingSec={remainingSec} showHourglassBonus={showHourglassBonus} />
      )}
    </Box>
  );
}
