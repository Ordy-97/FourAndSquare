import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';

export const capsuleSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: { xs: 0.35, sm: 0.5 },
  px: { xs: 0.55, sm: 0.85 },
  py: { xs: 0.2, sm: 0.35 },
  borderRadius: 999,
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
  whiteSpace: 'nowrap',
} as const;

const textSx = {
  fontWeight: 700,
  fontSize: { xs: '0.7rem', sm: '0.75rem' },
  fontFamily: 'var(--fas-font-heading)',
  whiteSpace: 'nowrap',
} as const;

const iconSx = {
  fontSize: { xs: 14, sm: 16 },
  flexShrink: 0,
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
          width: { xs: 17, sm: 20 },
          height: { xs: 17, sm: 20 },
          fontSize: { xs: '0.62rem', sm: '0.7rem' },
          fontWeight: 800,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        P
      </Avatar>
      <Typography variant="caption" sx={textSx}>
        {xp} {t('common.xp')}
      </Typography>
    </Box>
  );
}

export function StarsIndicator({ stars }: { readonly stars: number }): ReactNode {
  return (
    <Box sx={capsuleSx} data-testid="economy-stars-indicator" aria-label={`${stars} étoiles`}>
      <StarIcon sx={{ ...iconSx, color: 'warning.main' }} />
      <Typography variant="caption" sx={textSx}>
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
      <FavoriteIcon sx={{ ...iconSx, color: 'secondary.main' }} />
      <Typography variant="caption" sx={textSx}>
        {lives}/{maxLives}
      </Typography>
      {countdown ? (
        <Typography
          variant="caption"
          sx={{
            fontSize: { xs: '0.6rem', sm: '0.65rem' },
            color: 'text.secondary',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            letterSpacing: '-0.2px',
            ml: 0.15,
          }}
        >
          ({countdown})
        </Typography>
      ) : null}
    </Box>
  );
}

export interface CoinsIndicatorProps {
  readonly coins: number;
  readonly onClick?: () => void;
}

const COINS_BUTTON_SX = {
  ...capsuleSx,
  position: 'relative',
  cursor: 'pointer',
  font: 'inherit',
  color: 'inherit',
  // Enlarges the touch target to >= 44px without growing the visual capsule.
  '&::after': { content: '""', position: 'absolute', inset: '-10px -4px' },
} as const;

export function CoinsIndicator({ coins, onClick }: CoinsIndicatorProps): ReactNode {
  const { t } = useTranslation();
  const content = (
    <>
      <MonetizationOnIcon sx={{ ...iconSx, color: 'warning.main' }} />
      <Typography variant="caption" sx={textSx}>
        {coins}
      </Typography>
    </>
  );
  const aria = t('economy.coinsAria', { count: coins });
  if (!onClick) {
    return (
      <Box sx={capsuleSx} aria-label={aria} data-testid="economy-coins-indicator">
        {content}
      </Box>
    );
  }
  return (
    <ButtonBase
      onClick={onClick}
      sx={COINS_BUTTON_SX}
      aria-label={aria}
      data-testid="economy-coins-indicator"
    >
      {content}
    </ButtonBase>
  );
}
