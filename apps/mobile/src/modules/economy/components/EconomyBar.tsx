import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import { useEconomy, useLives } from '../hooks/index.js';

function XpIndicator({ xp }: { readonly xp: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
      aria-label={t('economy.xpAria', { count: xp })}
    >
      <Avatar
        sx={{
          width: 20,
          height: 20,
          fontSize: '0.7rem',
          fontWeight: 700,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        P
      </Avatar>
      <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
        {xp} {t('common.xp')}
      </Typography>
    </Box>
  );
}

interface LivesProps {
  readonly lives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
}

function LivesIndicator({ lives, maxLives, countdown }: LivesProps): ReactNode {
  const { t } = useTranslation();
  const label = countdown ? `${lives}/${maxLives} (${countdown})` : `${lives}/${maxLives}`;
  const aria = countdown
    ? t('economy.livesRegenAria', { count: lives, max: maxLives, time: countdown })
    : t('economy.livesAria', { count: lives, max: maxLives });

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }} aria-label={aria}>
      <FavoriteIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
      <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
        {label}
      </Typography>
    </Box>
  );
}

function CoinsIndicator({ coins }: { readonly coins: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}
      aria-label={t('economy.coinsAria', { count: coins })}
    >
      <MonetizationOnIcon sx={{ fontSize: 16, color: 'warning.main' }} />
      <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
        {coins}
      </Typography>
    </Box>
  );
}

export function EconomyBar(): ReactNode {
  const { xp, coins } = useEconomy();
  const { lives, maxLives, formattedCountdown } = useLives();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <XpIndicator xp={xp} />
      <LivesIndicator lives={lives} maxLives={maxLives} countdown={formattedCountdown} />
      <CoinsIndicator coins={coins} />
    </Box>
  );
}
