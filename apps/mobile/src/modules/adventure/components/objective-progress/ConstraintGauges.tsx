import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import type { LevelConfig } from '@fourandsquare/game-core';
import { useTotalTimeCountdown } from '../useTotalTimeCountdown.js';

export interface ConstraintGaugesProps {
  readonly config: LevelConfig;
  readonly movesCount: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly showHourglassBonus?: boolean;
  readonly onTimeUp?: () => void;
}

function MovesGauge({
  maxCoups,
  movesCount,
}: {
  readonly maxCoups: number;
  readonly movesCount: number;
}): ReactNode {
  const remaining = Math.max(0, maxCoups - movesCount);
  const percent = maxCoups > 0 ? Math.max(0, Math.min(100, (remaining / maxCoups) * 100)) : 0;
  const isAlert = remaining <= 2;

  return (
    <Box
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}
      data-testid="moves-counter"
    >
      <TouchAppOutlinedIcon
        sx={{ fontSize: '0.85rem', color: isAlert ? 'error.main' : 'text.secondary' }}
      />
      <LinearProgress
        variant="determinate"
        value={percent}
        color={isAlert ? 'error' : 'primary'}
        sx={{ width: 38, height: 5, borderRadius: 2.5 }}
      />
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: isAlert ? 'error.main' : 'text.secondary' }}
      >
        {remaining}/{maxCoups}
      </Typography>
    </Box>
  );
}

function TimeGauge({
  totalTime,
  remainingSec,
  showHourglassBonus,
}: {
  readonly totalTime: number;
  readonly remainingSec: number;
  readonly showHourglassBonus?: boolean;
}): ReactNode {
  const percent = totalTime > 0 ? Math.max(0, Math.min(100, (remainingSec / totalTime) * 100)) : 0;
  const isAlert = remainingSec <= 10;

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
      <Box
        sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}
        data-testid="total-time-counter"
      >
        <TimerOutlinedIcon
          sx={{ fontSize: '0.85rem', color: isAlert ? 'error.main' : 'text.secondary' }}
        />
        <LinearProgress
          variant="determinate"
          value={percent}
          color={isAlert ? 'error' : 'primary'}
          sx={{ width: 38, height: 5, borderRadius: 2.5 }}
        />
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: isAlert ? 'error.main' : 'text.secondary' }}
        >
          {remainingSec} s
        </Typography>
      </Box>
      {showHourglassBonus && (
        <Chip label="+10 s" color="success" size="small" data-testid="hourglass-bonus-feedback" />
      )}
    </Box>
  );
}

export function ConstraintGauges(props: ConstraintGaugesProps): ReactNode {
  const {
    config,
    movesCount,
    isGameOver,
    paused,
    addedSeconds = 0,
    showHourglassBonus,
    onTimeUp,
  } = props;
  const maxCoups = config.coups ?? 0;
  const totalTime = config.totalTime ?? 0;
  const remainingSec = useTotalTimeCountdown({
    totalTime,
    isGameOver,
    paused,
    addedSeconds,
    onTimeUp,
  });
  if (maxCoups <= 0 && totalTime <= 0) return null;

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      {maxCoups > 0 && <MovesGauge maxCoups={maxCoups} movesCount={movesCount} />}
      {totalTime > 0 && (
        <TimeGauge
          totalTime={totalTime}
          remainingSec={remainingSec}
          showHourglassBonus={showHourglassBonus}
        />
      )}
    </Box>
  );
}
