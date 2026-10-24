import { useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import type { LevelConfig } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

export interface PlayConstraintBarProps {
  readonly config: LevelConfig;
  readonly movesCount: number;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly onTimeUp?: () => void;
}

function useTotalTimeCountdown(
  totalTime: number,
  isGameOver: boolean,
  paused = false,
  onTimeUp?: () => void,
) {
  const [remainingSec, setRemainingSec] = useState(totalTime);
  const elapsedAccumulatedRef = useRef(0);
  const resumeTimeRef = useRef(Date.now());
  const hasEndedRef = useRef(false);

  useEffect(() => {
    elapsedAccumulatedRef.current = 0;
    resumeTimeRef.current = Date.now();
    hasEndedRef.current = false;
    setRemainingSec(totalTime);
  }, [totalTime]);

  useEffect(() => {
    if (paused) {
      elapsedAccumulatedRef.current += Date.now() - resumeTimeRef.current;
      return;
    }
    resumeTimeRef.current = Date.now();
  }, [paused]);

  useEffect(() => {
    if (totalTime <= 0 || isGameOver || paused) return;
    const interval = setInterval(() => {
      const currentMs = elapsedAccumulatedRef.current + (Date.now() - resumeTimeRef.current);
      const remaining = Math.max(0, totalTime - Math.floor(currentMs / 1000));
      setRemainingSec(remaining);
      if (remaining <= 0 && !hasEndedRef.current) {
        hasEndedRef.current = true;
        onTimeUp?.();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [totalTime, isGameOver, paused, onTimeUp]);

  return remainingSec;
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

export function PlayConstraintBar(props: PlayConstraintBarProps): ReactNode {
  const { config, movesCount, isGameOver, onTimeUp } = props;
  const maxCoups = config.coups ?? 0;
  const totalTime = config.totalTime ?? 0;
  const remainingSec = useTotalTimeCountdown(totalTime, isGameOver, props.paused, onTimeUp);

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
      {totalTime > 0 && <TimeChip remainingSec={remainingSec} />}
    </Box>
  );
}
