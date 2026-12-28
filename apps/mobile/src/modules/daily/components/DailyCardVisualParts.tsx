import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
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
