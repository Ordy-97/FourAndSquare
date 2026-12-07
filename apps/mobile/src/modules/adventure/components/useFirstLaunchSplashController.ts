import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { getPendingInviteRoom } from '../../../shared/invite/index.js';
import { hasStartupSplashShown } from '../../../shared/startup/index.js';
import { usePwaInstall } from '../../../hooks/usePwaInstall.js';
import { generateSaveTransferCode } from '../../save-transfer/index.js';
import { loadTutorialData, markFirstLaunchDone } from '../storage/tutorialStorage.js';

const SPLASH_DURATION_MS = 2500;
const MODAL_APPEAR_DELAY_MS = 300;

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
      if (mounted && data.firstLaunchDone) void navigate('/', { replace: true });
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);
}

function useSplashTimers(isInstallable: boolean, onTimeout: () => void) {
  const [splashDone, setSplashDone] = useState(hasStartupSplashShown);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    const duration = hasStartupSplashShown() ? 0 : SPLASH_DURATION_MS;
    const timer = setTimeout(() => {
      if (isInstallable) setSplashDone(true);
      else onTimeout();
    }, duration);
    return () => clearTimeout(timer);
  }, [isInstallable, onTimeout]);

  useEffect(() => {
    if (!splashDone || !isInstallable) return;
    const delay = hasStartupSplashShown() ? 0 : MODAL_APPEAR_DELAY_MS;
    const timer = setTimeout(() => setShowInstall(true), delay);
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

export function useFirstLaunchSplashController(targetRoute: string) {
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
  const handlers = useInstallHandlers(pwa, advance, setShowInstall);
  const handleSplashClick = useCallback(() => {
    if (showInstall || handlers.showGuide) return;
    if (pwa.isInstallable) setShowInstall(true);
    else advance();
  }, [showInstall, handlers.showGuide, pwa.isInstallable, setShowInstall, advance]);
  return { showInstall, ...handlers, platform: pwa.platform, handleSplashClick };
}
