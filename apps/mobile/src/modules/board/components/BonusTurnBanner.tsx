import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface BonusTurnBannerProps {
  readonly show: boolean;
}

export function BonusTurnBanner({ show }: BonusTurnBannerProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Fade in={show} timeout={200} unmountOnExit>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          pointerEvents: 'none',
          bgcolor: 'secondary.main',
          color: 'secondary.contrastText',
          px: 3,
          py: 1.5,
          borderRadius: 3,
          boxShadow: 6,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: 1.5, textAlign: 'center' }}>
          {t('board.bonusBanner')}
        </Typography>
      </Box>
    </Fade>
  );
}
