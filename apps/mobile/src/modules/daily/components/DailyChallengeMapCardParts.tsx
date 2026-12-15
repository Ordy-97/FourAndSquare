import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';

export function MiniGrid3x3(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 4.5px)', gap: '2.5px' }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <Box
          key={i}
          sx={{
            width: 4.5,
            height: 4.5,
            borderRadius: '50%',
            bgcolor: i === 4 ? 'warning.main' : 'var(--fas-daily-card-dot)',
          }}
        />
      ))}
    </Box>
  );
}

export function formatUtcCountdown(
  ms: number,
  t: (k: string, p?: Record<string, number>) => string,
): string {
  const totalMin = Math.max(1, Math.ceil(ms / 60_000));
  if (totalMin >= 60) {
    return t('daily.card.countdownHours', { hours: Math.ceil(totalMin / 60) });
  }
  return t('daily.card.countdownMinutes', { minutes: totalMin });
}

function SolvedStarsFooter({
  stars,
  countdown,
}: {
  readonly stars: 1 | 2 | 3;
  readonly countdown: string;
}): ReactNode {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
        {[1, 2, 3].map((n) => (
          <StarIcon
            key={n}
            sx={{ fontSize: 11, color: n <= stars ? 'warning.main' : 'action.disabled' }}
          />
        ))}
      </Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontSize: '0.62rem', fontWeight: 700, lineHeight: 1 }}
      >
        {countdown}
      </Typography>
    </Box>
  );
}

export function CardStatusFooter({
  unlocked,
  stars,
  countdown,
}: {
  readonly unlocked: boolean;
  readonly stars: 0 | 1 | 2 | 3;
  readonly countdown: string;
}): ReactNode {
  const { t } = useTranslation();
  if (!unlocked) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, color: 'text.secondary' }}>
        <LockOutlinedIcon sx={{ fontSize: 12 }} />
        <Typography variant="caption" sx={{ fontSize: '0.6rem', fontWeight: 700, lineHeight: 1.1 }}>
          {t('daily.card.lockedSub')}
        </Typography>
      </Box>
    );
  }
  if (stars !== 0) return <SolvedStarsFooter stars={stars} countdown={countdown} />;
  return (
    <Chip
      size="small"
      color="secondary"
      label={t('daily.card.newBadge')}
      data-testid="daily-card-new-badge"
      sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800, '& .MuiChip-label': { px: 0.75 } }}
    />
  );
}
