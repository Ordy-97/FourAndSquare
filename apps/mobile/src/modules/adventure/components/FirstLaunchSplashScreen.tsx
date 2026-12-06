import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../../shared/ui/index.js';
import { PwaInstallModal } from '../../../features/onboarding/components/PwaInstallModal/index.js';
import { PwaInstallDialog } from '../../../shared/pwa/index.js';
import { InstallTransferCodeBox } from '../../save-transfer/index.js';
import {
  CONTAINER_SX,
  TITLE_SX,
  WELCOME_PLAY_BTN_SX,
  WELCOME_SUBTITLE_SX,
} from './FirstLaunchSplashScreenStyles.js';
import { MascotAvatar } from './MascotAvatar.js';
import { useFirstLaunchSplashController } from './useFirstLaunchSplashController.js';

export interface FirstLaunchSplashScreenProps {
  readonly targetRoute?: string;
}

function SplashInstallOverlays({
  c,
}: {
  readonly c: ReturnType<typeof useFirstLaunchSplashController>;
}): ReactNode {
  return (
    <>
      <PwaInstallModal
        open={c.showInstall}
        onInstall={c.handleInstall}
        onDismiss={c.handleDismiss}
      />
      <PwaInstallDialog
        open={c.showGuide}
        onClose={c.handleGuideClose}
        platform={c.platform}
        canPromptNative={false}
        transferCodeSlot={<InstallTransferCodeBox open={c.showGuide} />}
      />
    </>
  );
}

export function FirstLaunchSplashScreen({
  targetRoute = '/adventure/play/level-1',
}: FirstLaunchSplashScreenProps): ReactNode {
  const { t } = useTranslation();
  const c = useFirstLaunchSplashController(targetRoute);
  return (
    <Box data-testid="first-launch-splash" sx={CONTAINER_SX} onClick={c.handleSplashClick}>
      <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Logo size={80} />
        <MascotAvatar expression="happy" size={64} testId="welcome-mascot" />
      </Box>
      <Typography variant="h4" component="h1" sx={TITLE_SX}>
        FourAndSquare
      </Typography>
      <Typography variant="h6" component="p" sx={WELCOME_SUBTITLE_SX}>
        {t('adventure.welcome.title')}
      </Typography>
      <Button
        variant="contained"
        startIcon={<PlayArrowIcon />}
        data-testid="welcome-play-button"
        sx={WELCOME_PLAY_BTN_SX}
        onClick={(e) => {
          e.stopPropagation();
          c.handleSplashClick();
        }}
      >
        {t('adventure.welcome.play')}
      </Button>
      <SplashInstallOverlays c={c} />
    </Box>
  );
}
