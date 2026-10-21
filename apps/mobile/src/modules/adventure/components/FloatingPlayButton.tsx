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

export function FloatingPlayButton({ level, onClick }: FloatingPlayButtonProps): ReactNode {
  const { t } = useTranslation();
  if (!level) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 68,
        left: 0,
        right: 0,
        zIndex: 1050,
        maxWidth: { xs: '100%', sm: 440 },
        mx: 'auto',
        px: 2,
        pointerEvents: 'none',
      }}
    >
      <Button
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        startIcon={<PlayArrowIcon />}
        onClick={onClick}
        data-testid="floating-play-button"
        sx={{
          pointerEvents: 'auto',
          py: 1.2,
          fontWeight: 800,
          fontSize: '1rem',
          borderRadius: 4,
          boxShadow: 4,
          letterSpacing: 0.5,
        }}
      >
        {t('adventure.playLevelButton', { number: level.number })}
      </Button>
    </Box>
  );
}
