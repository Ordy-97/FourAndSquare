import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';

export interface FloatingPlayButtonProps {
  readonly level: AdventureLevel | null;
  readonly onClick: () => void;
}

const CONTAINER_SX = {
  position: 'fixed' as const,
  bottom:
    'var(--floating-cta-bottom, calc(var(--bottom-nav-actual-height, calc(var(--bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px) + 4px)) + 12px))',
  left: 0,
  right: 0,
  zIndex: 1050,
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  px: { xs: 2, sm: 2.5 },
  pointerEvents: 'none' as const,
};

const BUTTON_SX = {
  pointerEvents: 'auto' as const,
  py: { xs: 1.1, sm: 1.25 },
  minHeight: { xs: 46, sm: 50 },
  fontWeight: 800,
  fontSize: { xs: '0.92rem', sm: '1rem' },
  borderRadius: 4,
  boxShadow: 4,
  letterSpacing: 0.5,
};

export function FloatingPlayButton({ level, onClick }: FloatingPlayButtonProps): ReactNode {
  const { t } = useTranslation();
  if (!level) return null;

  return (
    <Box sx={CONTAINER_SX}>
      <Button
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        startIcon={<PlayArrowIcon />}
        onClick={onClick}
        data-testid="floating-play-button"
        sx={BUTTON_SX}
      >
        {t('adventure.playLevelButton', { number: level.number })}
      </Button>
    </Box>
  );
}
