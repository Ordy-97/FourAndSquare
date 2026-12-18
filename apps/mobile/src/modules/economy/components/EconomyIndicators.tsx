import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import StarIcon from '@mui/icons-material/Star';
import { useTranslation } from 'react-i18next';
import { capsuleSx } from './economyIndicatorStyles.js';
export { capsuleSx } from './economyIndicatorStyles.js';
export { CoinsIndicator, type CoinsIndicatorProps } from './EconomyCoinsIndicator.js';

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

function buildXpAvatarSx(frameColor?: string | null, frameIconUrl?: string | null) {
  return {
    width: { xs: 17, sm: 20 },
    height: { xs: 17, sm: 20 },
    fontSize: { xs: '0.62rem', sm: '0.7rem' },
    fontWeight: 800,
    bgcolor: frameIconUrl ? 'background.default' : 'primary.main',
    color: 'primary.contrastText',
    ...(frameColor ? { border: `1.5px solid ${frameColor}` } : {}),
  } as const;
}

export function XpIndicator(p: {
  readonly xp: number;
  readonly onClick?: () => void;
  readonly frameColor?: string | null;
  readonly frameIconUrl?: string | null;
}): ReactNode {
  const { t } = useTranslation();
  const pill = (
    <Box
      sx={{
        ...capsuleSx,
        ...(p.frameColor ? { borderColor: p.frameColor, borderWidth: 1.5 } : {}),
      }}
      aria-label={p.onClick ? t('cosmetics.openProfileAria') : t('economy.xpAria', { count: p.xp })}
      data-testid="economy-xp-indicator"
    >
      <Avatar src={p.frameIconUrl || undefined} sx={buildXpAvatarSx(p.frameColor, p.frameIconUrl)}>
        P
      </Avatar>
      <Typography variant="caption" sx={textSx}>
        {p.xp} {t('common.xp')}
      </Typography>
    </Box>
  );
  if (!p.onClick) return pill;
  return (
    <ButtonBase onClick={p.onClick} sx={{ borderRadius: 999 }} data-testid="economy-xp-button">
      {pill}
    </ButtonBase>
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
