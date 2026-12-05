import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';
import { getPendingInviteRoom } from '../../../shared/invite/index.js';
import { Logo } from '../../../shared/ui/index.js';
import { usePwaInstall } from '../../../hooks/usePwaInstall.js';
import { PwaInstallModal } from '../../../features/onboarding/components/PwaInstallModal/index.js';
import { PwaInstallDialog } from '../../../shared/pwa/index.js';
import { InstallTransferCodeBox, generateSaveTransferCode } from '../../save-transfer/index.js';
import { loadTutorialData, markFirstLaunchDone } from '../storage/tutorialStorage.js';
import { CONTAINER_SX, TITLE_SX } from './FirstLaunchSplashScreenStyles.js';

const SPLASH_DURATION_MS = 2500;
const MODAL_APPEAR_DELAY_MS = 300;

export interface FirstLaunchSplashScreenProps {
  readonly targetRoute?: string;
}

function useInitialCheck(): void {
  const navigate = useNavigate();
  useEffect(() => {
    const inviteCode = getPendingInviteRoom();
    if (inviteCode) {
      void navigate(`/online?join=${inviteCode}&invite=1`, { replace: true });
      return;
    }
    let mounted = true;
    void loadTutorialData().then((data) => {
      if (!mounted) return;
      if (data.firstLaunchDone) {
        void navigate('/', { replace: true });
      }
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);
}

function useSplashTimers(isInstallable: boolean, onTimeout: () => void) {
  const [splashDone, setSplashDone] = useState(false);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isInstallable) setSplashDone(true);
      else onTimeout();
    }, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isInstallable, onTimeout]);

  useEffect(() => {
    if (!splashDone || !isInstallable) return;
    const timer = setTimeout(() => setShowInstall(true), MODAL_APPEAR_DELAY_MS);
    return () => clearTimeout(timer);
  }, [splashDone, isInstallable]);

  return { showInstall, setShowInstall };
}

function useInstallHandlers(
  pwa: ReturnType<typeof usePwaInstall>,
  advance: () => void,
  setShowInstall: (open: boolean) => void,
) {
  const [showGuide, setShowGuide] = useState(false);

  const handleInstall = useCallback(async () => {
    setShowInstall(false);
    if (pwa.canPromptNative) {
      await pwa.triggerInstall();
      advance();
    } else setShowGuide(true);
  }, [pwa, advance, setShowInstall]);

  const handleGuideClose = useCallback(() => {
    setShowGuide(false);
    pwa.dismissInstall();
    advance();
  }, [pwa, advance]);

  const handleDismiss = useCallback(() => {
    setShowInstall(false);
    pwa.dismissInstall();
    advance();
  }, [pwa, advance, setShowInstall]);

  return { showGuide, handleInstall, handleGuideClose, handleDismiss };
}

function useFirstLaunchSplashController(targetRoute: string) {
  const navigate = useNavigate();
  const advancedRef = useRef(false);
  const pwa = usePwaInstall({
    onInstallAccepted: async () => {
      await generateSaveTransferCode('install', true);
    },
  });
  useInitialCheck();

  const advance = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    void markFirstLaunchDone();
    void navigate(targetRoute, { replace: true });
  }, [navigate, targetRoute]);

  const { showInstall, setShowInstall } = useSplashTimers(pwa.isInstallable, advance);
  const { showGuide, handleInstall, handleGuideClose, handleDismiss } = useInstallHandlers(
    pwa,
    advance,
    setShowInstall,
  );

  const handleSplashClick = useCallback(() => {
    if (showInstall || showGuide) return;
    if (pwa.isInstallable) setShowInstall(true);
    else advance();
  }, [showInstall, showGuide, pwa.isInstallable, setShowInstall, advance]);

  return {
    showInstall,
    showGuide,
    platform: pwa.platform,
    handleSplashClick,
    handleInstall,
    handleGuideClose,
    handleDismiss,
  };
}

export function FirstLaunchSplashScreen({
  targetRoute = '/adventure/play/level-1',
}: FirstLaunchSplashScreenProps): ReactNode {
  const {
    showInstall,
    showGuide,
    platform,
    handleSplashClick,
    handleInstall,
    handleGuideClose,
    handleDismiss,
  } = useFirstLaunchSplashController(targetRoute);

  return (
    <Box data-testid="first-launch-splash" sx={CONTAINER_SX} onClick={handleSplashClick}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
        <Logo size={104} />
      </Box>
      <Typography variant="h3" component="h1" sx={TITLE_SX}>
        FourAndSquare
      </Typography>
      <PwaInstallModal open={showInstall} onInstall={handleInstall} onDismiss={handleDismiss} />
      <PwaInstallDialog
        open={showGuide}
        onClose={handleGuideClose}
        platform={platform}
        canPromptNative={false}
        transferCodeSlot={<InstallTransferCodeBox open={showGuide} />}
      />
    </Box>
  );
}
