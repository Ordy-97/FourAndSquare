import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';
import { Logo } from '../../../shared/ui/index.js';
import { usePwaInstall } from '../../../hooks/usePwaInstall.js';
import { PwaInstallModal } from '../../../features/onboarding/components/PwaInstallModal/index.js';
import { loadTutorialData, markFirstLaunchDone } from '../storage/tutorialStorage.js';

const SPLASH_DURATION_MS = 2500;
const MODAL_APPEAR_DELAY_MS = 300;

const CONTAINER_SX = {
  width: '100%',
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: 'background.default',
  cursor: 'pointer',
  userSelect: 'none',
  p: 2,
  animation: 'splashFadeIn 600ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
  '@keyframes splashFadeIn': {
    '0%': { opacity: 0, transform: 'scale(0.92)' },
    '100%': { opacity: 1, transform: 'scale(1)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

const TITLE_SX = {
  fontWeight: 900,
  fontFamily: 'Outfit, sans-serif',
  color: 'primary.main',
  letterSpacing: '-0.5px',
  textAlign: 'center',
} as const;

export interface FirstLaunchSplashScreenProps {
  readonly targetRoute?: string;
}

function useInitialCheck(): void {
  const navigate = useNavigate();
  useEffect(() => {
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

function useFirstLaunchSplashController(targetRoute: string) {
  const navigate = useNavigate();
  const advancedRef = useRef(false);
  const pwa = usePwaInstall();
  useInitialCheck();

  const advance = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    void markFirstLaunchDone();
    void navigate(targetRoute, { replace: true });
  }, [navigate, targetRoute]);

  const { showInstall, setShowInstall } = useSplashTimers(pwa.isInstallable, advance);

  const handleInstall = useCallback(async () => {
    setShowInstall(false);
    await pwa.triggerInstall();
    advance();
  }, [pwa, advance, setShowInstall]);

  const handleDismiss = useCallback(() => {
    setShowInstall(false);
    pwa.dismissInstall();
    advance();
  }, [pwa, advance, setShowInstall]);

  const handleSplashClick = useCallback(() => {
    if (showInstall) return;
    if (pwa.isInstallable) setShowInstall(true);
    else advance();
  }, [showInstall, pwa.isInstallable, setShowInstall, advance]);

  return { showInstall, handleSplashClick, handleInstall, handleDismiss };
}

export function FirstLaunchSplashScreen({
  targetRoute = '/adventure/play/level-1',
}: FirstLaunchSplashScreenProps): ReactNode {
  const { showInstall, handleSplashClick, handleInstall, handleDismiss } =
    useFirstLaunchSplashController(targetRoute);

  return (
    <Box data-testid="first-launch-splash" sx={CONTAINER_SX} onClick={handleSplashClick}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
        <Logo size={104} />
      </Box>
      <Typography variant="h3" component="h1" sx={TITLE_SX}>
        FourAndSquare
      </Typography>
      <PwaInstallModal open={showInstall} onInstall={handleInstall} onDismiss={handleDismiss} />
    </Box>
  );
}
