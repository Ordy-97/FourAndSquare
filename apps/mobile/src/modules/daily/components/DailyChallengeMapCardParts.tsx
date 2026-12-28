import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import StarIcon from '@mui/icons-material/Star';
import { getDailyFamilySpec, type DailyFamilyId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { getDailyFamilyIcon } from '../config/dailyFamilyUi.js';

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

export function CardFamilyLine({
  families,
}: {
  readonly families: readonly DailyFamilyId[];
}): ReactNode {
  const { t } = useTranslation();
  const primary = families[0] ?? 'classicTight';
  const Icon = getDailyFamilyIcon(primary);
  const name = t(getDailyFamilySpec(primary).nameKey);
  return (
    <Box
      data-testid="daily-card-family"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1px',
        width: '100%',
      }}
    >
      <Icon sx={{ fontSize: 16, color: 'primary.main' }} />
      <Typography
        variant="caption"
        sx={{
          fontSize: '0.52rem',
          fontWeight: 800,
          lineHeight: 1.05,
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          color: 'text.primary',
        }}
      >
        {name}
      </Typography>
    </Box>
  );
}

export function DiscoveryPill(): ReactNode {
  const { t } = useTranslation();
  return (
    <Chip
      size="small"
      color="warning"
      data-testid="daily-card-discovery-badge"
      label={t('daily.card.discoveryBadge')}
      sx={{
        position: 'absolute',
        top: -10,
        left: '50%',
        transform: 'translateX(-50%)',
        height: 16,
        fontSize: '0.5rem',
        fontWeight: 800,
        pointerEvents: 'none',
        zIndex: 2,
        '& .MuiChip-label': { px: 0.6 },
      }}
    />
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
