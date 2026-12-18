import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { getPendingInviteRoom } from '../../../shared/invite/index.js';
import { hasStartupSplashShown } from '../../../shared/startup/index.js';
import { loadTutorialData, markFirstLaunchDone } from '../storage/tutorialStorage.js';

const SPLASH_DURATION_MS = 2500;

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

export function useFirstLaunchSplashController(targetRoute: string) {
  const navigate = useNavigate();
  const advancedRef = useRef(false);
  useInitialCheck();

  const advance = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    void markFirstLaunchDone();
    void navigate(targetRoute, { replace: true });
  }, [navigate, targetRoute]);

  useEffect(() => {
    const duration = hasStartupSplashShown() ? 0 : SPLASH_DURATION_MS;
    const timer = setTimeout(advance, duration);
    return () => clearTimeout(timer);
  }, [advance]);

  return { handleSplashClick: advance };
}
