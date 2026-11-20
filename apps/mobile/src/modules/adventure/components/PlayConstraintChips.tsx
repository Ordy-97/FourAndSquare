import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import WavesOutlinedIcon from '@mui/icons-material/WavesOutlined';
import { useTranslation } from 'react-i18next';

export function MovesChip({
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

export function TimeChip({ remainingSec }: { readonly remainingSec: number }): ReactNode {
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

export function TideChip({ turnsUntilNext }: { readonly turnsUntilNext: number }): ReactNode {
  const { t } = useTranslation();
  const isAlert = turnsUntilNext <= 1;

  return (
    <Chip
      icon={<WavesOutlinedIcon />}
      color={isAlert ? 'warning' : 'default'}
      variant={isAlert ? 'filled' : 'outlined'}
      size="small"
      data-testid="tide-counter"
      label={t('adventure.play.tideTurns', { count: turnsUntilNext })}
      sx={{ fontWeight: 700 }}
    />
  );
}

export function TotalTimeGroup({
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

export function PhaseChip({ phaseNumber }: { readonly phaseNumber: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Chip
      color="primary"
      size="small"
      data-testid="phase-counter"
      label={t('adventure.play.phase', { number: phaseNumber })}
      sx={{ fontWeight: 700 }}
    />
  );
}
