import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
export { CardFamilyLine, DiscoveryPill, MiniGrid3x3 } from './DailyCardVisualParts.js';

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
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
        {[1, 2, 3].map((n) => (
          <StarIcon
            key={n}
            sx={{ fontSize: 10, color: n <= stars ? 'warning.main' : 'action.disabled' }}
          />
        ))}
      </Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontSize: '0.6rem', fontWeight: 800, lineHeight: 1 }}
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
      <Box
        sx={{ display: 'inline-flex', alignItems: 'center', gap: '2px', color: 'text.secondary' }}
      >
        <LockOutlinedIcon sx={{ fontSize: 11 }} />
        <Typography variant="caption" sx={{ fontSize: '0.6rem', fontWeight: 800, lineHeight: 1.1 }}>
          {t('daily.card.lockedSub')}
        </Typography>
      </Box>
    );
  }
  if (stars !== 0) return <SolvedStarsFooter stars={stars} countdown={countdown} />;
  return (
    <Typography
      component="span"
      variant="caption"
      data-testid="daily-card-new-badge"
      sx={{
        fontSize: '0.66rem',
        fontWeight: 800,
        lineHeight: 1.2,
        color: 'inherit',
        letterSpacing: 0.2,
      }}
    >
      {t('daily.card.newBadge')}
    </Typography>
  );
}
