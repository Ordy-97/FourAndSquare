import { useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { PlayerId } from '@fourandsquare/game-core';

export interface TurnTimerProps {
  readonly activePlayer: PlayerId;
  readonly turnDurationMs: number;
  readonly movesCount: number;
  readonly isChrono: boolean;
  readonly isGameOver: boolean;
  readonly isPaused?: boolean;
}

const TICK_INTERVAL_MS = 100;
const ALERT_THRESHOLD_MS = 3000;

export function useTurnCountdown(props: TurnTimerProps) {
  const { activePlayer, turnDurationMs, movesCount, isChrono, isGameOver, isPaused } = props;
  const [remainingMs, setRemainingMs] = useState(turnDurationMs);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
    setRemainingMs(turnDurationMs);
  }, [movesCount, activePlayer, turnDurationMs, isPaused]);

  useEffect(() => {
    if (!isChrono || isGameOver || isPaused) return;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      setRemainingMs(Math.max(0, turnDurationMs - elapsed));
    }, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isChrono, isGameOver, isPaused, turnDurationMs]);

  const seconds = Math.ceil(remainingMs / 1000);
  const percent = Math.max(0, Math.min(100, (remainingMs / turnDurationMs) * 100));
  const isAlert = remainingMs <= ALERT_THRESHOLD_MS;
  const color = isAlert
    ? 'error.main'
    : activePlayer === 'player1'
      ? 'primary.main'
      : 'secondary.main';

  return { remainingMs, seconds, percent, isAlert, color };
}

function TimerBar({
  percent,
  color,
}: {
  readonly percent: number;
  readonly color: string;
}): ReactNode {
  return (
    <Box sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: 'action.hover', overflow: 'hidden' }}>
      <Box
        data-testid="turn-timer-bar"
        style={{ width: `${percent}%` }}
        sx={{
          height: '100%',
          bgcolor: color,
          transition: 'width 100ms linear, background-color 200ms ease',
        }}
      />
    </Box>
  );
}

export function TurnTimer(props: TurnTimerProps): ReactNode {
  const { isChrono, isGameOver } = props;
  const { seconds, percent, color } = useTurnCountdown(props);

  if (!isChrono || isGameOver) return null;

  return (
    <Box
      data-testid="turn-timer"
      role="timer"
      aria-label="Chrono du tour"
      sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5 }}
    >
      <TimerBar percent={percent} color={color} />
      <Typography
        variant="caption"
        data-testid="turn-timer-text"
        sx={{ fontWeight: 700, color, minWidth: 32, textAlign: 'right' }}
      >
        {seconds} s
      </Typography>
    </Box>
  );
}

export function ActivePlayerTimerSeconds({
  player,
  activePlayer,
  turnDurationMs,
  movesCount,
  isChrono,
  isGameOver,
}: TurnTimerProps & { readonly player: PlayerId }): ReactNode {
  const { seconds, color } = useTurnCountdown({
    activePlayer,
    turnDurationMs,
    movesCount,
    isChrono,
    isGameOver,
  });

  if (!isChrono || isGameOver || player !== activePlayer) return null;

  return (
    <Typography
      variant="caption"
      data-testid="active-player-seconds"
      sx={{
        fontWeight: 700,
        color,
        display: 'inline-block',
        ml: 0.5,
      }}
    >
      ({seconds} s)
    </Typography>
  );
}
