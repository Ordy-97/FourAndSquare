import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { getAvatarDataUri } from '../../../shared/ui/index.js';
import { ONBOARDING_AVATAR_SEEDS } from '../config/index.js';

export interface OpponentIntroCardProps {
  readonly open: boolean;
  readonly onDismiss: () => void;
}

const backdropSx = {
  position: 'fixed',
  inset: 0,
  zIndex: 1300,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: 'rgba(15, 23, 42, 0.45)',
  px: 2,
} as const;

const cardSx = {
  width: '100%',
  maxWidth: 320,
  p: 2.5,
  borderRadius: 3,
  textAlign: 'center',
  cursor: 'pointer',
  border: '2px solid',
  borderColor: 'divider',
  animation: 'opponentIntroPop 220ms ease-out',
  '@keyframes opponentIntroPop': {
    '0%': { opacity: 0, transform: 'scale(0.94)' },
    '100%': { opacity: 1, transform: 'scale(1)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

function AvatarBadge({
  seed,
  label,
  borderColor,
}: {
  readonly seed: string;
  readonly label: string;
  readonly borderColor: 'primary.main' | 'secondary.main';
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      <Box
        component="img"
        src={getAvatarDataUri(seed)}
        alt={label}
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: '3px solid',
          borderColor,
          bgcolor: 'background.default',
        }}
      />
      <Typography variant="caption" sx={{ fontWeight: 800, color: borderColor }}>
        {label}
      </Typography>
    </Box>
  );
}

function AvatarPair(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, mb: 1.5 }}>
      <AvatarBadge
        seed={ONBOARDING_AVATAR_SEEDS.player1}
        label={t('adventure.play.turnPills.you')}
        borderColor="primary.main"
      />
      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.secondary' }}>
        VS
      </Typography>
      <AvatarBadge
        seed={ONBOARDING_AVATAR_SEEDS.ai}
        label={t('adventure.play.turnPills.opponentRed')}
        borderColor="secondary.main"
      />
    </Box>
  );
}

export function OpponentIntroCard({ open, onDismiss }: OpponentIntroCardProps): ReactNode {
  const { t } = useTranslation();
  if (!open) return null;

  return (
    <Box
      sx={backdropSx}
      onClick={onDismiss}
      role="dialog"
      aria-label={t('adventure.play.opponentIntro.title')}
      data-testid="opponent-intro-card"
    >
      <Paper elevation={8} sx={cardSx}>
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
          {t('adventure.play.opponentIntro.title')}
        </Typography>
        <AvatarPair />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
          {t('adventure.play.opponentIntro.subtitle')}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.75 }}>
          {t('adventure.play.opponentIntro.skip')}
        </Typography>
      </Paper>
    </Box>
  );
}
