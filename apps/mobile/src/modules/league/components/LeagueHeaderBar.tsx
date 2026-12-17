import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { computeRemainingWeekMs, type LeagueDivisionId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { LeagueDivisionBadge } from './LeagueDivisionBadge.js';

function formatCountdown(
  endsAtIso: string,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  const remaining = computeRemainingWeekMs(endsAtIso, Date.now());
  if (remaining <= 0) return t('league.timeEnded');
  const mins = Math.floor(remaining / 60_000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const remMins = mins % 60;
  const time =
    days > 0
      ? t('league.countdownDaysHours', { days, hours })
      : hours > 0
        ? t('league.countdownHoursMinutes', { hours, minutes: remMins })
        : t('league.countdownMinutes', { minutes: Math.max(1, remMins) });
  return t('league.timeRemaining', { time });
}

export function LeagueHeaderBar({
  endsAt,
  division,
  onBack,
}: {
  readonly endsAt: string;
  readonly division: LeagueDivisionId;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <IconButton onClick={onBack} aria-label={t('league.backAria')}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="h6" fontWeight={800}>
            {t('league.rankingsTitle')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatCountdown(endsAt, t)}
          </Typography>
        </Box>
      </Stack>
      <LeagueDivisionBadge division={division} />
    </Box>
  );
}
