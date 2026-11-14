import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useTranslation } from 'react-i18next';

export interface ComingSoonBannerProps {
  readonly onReplay: () => void;
  readonly title?: string;
  readonly subtitle?: string;
  readonly buttonText?: string;
  readonly 'data-testid'?: string;
}

const BANNER_BOX_SX = {
  background: 'linear-gradient(160deg, #2E3192 0%, #0d1066 100%)',
  borderRadius: '20px',
  p: '28px 20px',
  textAlign: 'center' as const,
  maxWidth: 340,
  mx: 'auto',
  my: 3,
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  color: '#ffffff',
  boxShadow: '0 8px 24px rgba(13, 16, 102, 0.3)',
};

const ICON_SX = {
  fontSize: 48,
  color: '#F5C518',
  animation: 'fasBounceIn 400ms ease forwards',
  mb: 1.5,
};

const TITLE_SX = {
  color: '#ffffff',
  fontWeight: 700,
  mb: 0.5,
};

const SUBTITLE_SX = {
  color: 'rgba(255, 255, 255, 0.7)',
  mb: 1,
};

const BUTTON_SX = {
  borderRadius: '50px',
  color: '#ffffff',
  borderColor: '#ffffff',
  height: '46px',
  mt: 2,
  fontWeight: 700,
  textTransform: 'none' as const,
  '&:hover': {
    borderColor: '#ffffff',
    bgcolor: 'rgba(255, 255, 255, 0.12)',
  },
};

export function ComingSoonBanner({
  onReplay,
  title,
  subtitle,
  buttonText,
  'data-testid': testId = 'coming-soon-banner',
}: ComingSoonBannerProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={BANNER_BOX_SX} data-testid={testId}>
      <RocketLaunchIcon sx={ICON_SX} />
      <Typography variant="h6" sx={TITLE_SX} data-testid="coming-soon-title">
        {title ?? t('adventure.comingSoon.title', 'Tu es allé au bout !')}
      </Typography>
      <Typography variant="body2" sx={SUBTITLE_SX} data-testid="coming-soon-subtitle">
        {subtitle ??
          t('adventure.comingSoon.subtitle', 'Les prochains chapitres arrivent bientôt.')}
      </Typography>
      <Button
        variant="outlined"
        fullWidth
        onClick={onReplay}
        data-testid="coming-soon-replay-button"
        sx={BUTTON_SX}
      >
        {buttonText ?? t('adventure.comingSoon.replayButton', 'Rejouer un chapitre')}
      </Button>
    </Box>
  );
}
