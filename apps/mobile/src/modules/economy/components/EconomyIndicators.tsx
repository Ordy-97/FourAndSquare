import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';

export const capsuleSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 0.85,
  py: 0.35,
  borderRadius: 999,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  whiteSpace: 'nowrap',
} as const;

export function XpIndicator({ xp }: { readonly xp: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={capsuleSx}
      aria-label={t('economy.xpAria', { count: xp })}
      data-testid="economy-xp-indicator"
    >
      <Avatar
        sx={{
          width: 20,
          height: 20,
          fontSize: '0.7rem',
          fontWeight: 800,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        P
      </Avatar>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          fontSize: '0.75rem',
          fontFamily: 'Outfit, sans-serif',
          whiteSpace: 'nowrap',
        }}
      >
        {xp} {t('common.xp')}
      </Typography>
    </Box>
  );
}

export function StarsIndicator({ stars }: { readonly stars: number }): ReactNode {
  return (
    <Box sx={capsuleSx} data-testid="economy-stars-indicator" aria-label={`${stars} étoiles`}>
      <StarIcon sx={{ fontSize: 16, color: 'warning.main', flexShrink: 0 }} />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          fontSize: '0.75rem',
          fontFamily: 'Outfit, sans-serif',
          whiteSpace: 'nowrap',
        }}
      >
        {stars}
      </Typography>
    </Box>
  );
}

export interface LivesProps {
  readonly lives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
}

export function LivesIndicator({ lives, maxLives, countdown }: LivesProps): ReactNode {
  const { t } = useTranslation();
  const aria = countdown
    ? t('economy.livesRegenAria', { count: lives, max: maxLives, time: countdown })
    : t('economy.livesAria', { count: lives, max: maxLives });

  return (
    <Box sx={capsuleSx} aria-label={aria} data-testid="economy-lives-indicator">
      <FavoriteIcon sx={{ fontSize: 16, color: 'secondary.main', flexShrink: 0 }} />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          fontSize: '0.75rem',
          fontFamily: 'Outfit, sans-serif',
          whiteSpace: 'nowrap',
        }}
      >
        {lives}/{maxLives}
      </Typography>
      {countdown ? (
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.65rem',
            color: 'text.secondary',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            ml: 0.25,
          }}
        >
          ({countdown})
        </Typography>
      ) : null}
    </Box>
  );
}

export function CoinsIndicator({ coins }: { readonly coins: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={capsuleSx}
      aria-label={t('economy.coinsAria', { count: coins })}
      data-testid="economy-coins-indicator"
    >
      <MonetizationOnIcon sx={{ fontSize: 16, color: 'warning.main', flexShrink: 0 }} />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          fontSize: '0.75rem',
          fontFamily: 'Outfit, sans-serif',
          whiteSpace: 'nowrap',
        }}
      >
        {coins}
      </Typography>
    </Box>
  );
}
