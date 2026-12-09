import { useCallback, useEffect } from 'react';
import { SplashScreen } from '@capacitor/splash-screen';
import { useNavigate } from 'react-router';
import { getBoardAudio, useAppVisibility } from '../../modules/board/index.js';
import { attachFcmTapListener } from '../../modules/notifications/index.js';
import { isNativePlatform } from '../../shared/platform/index.js';
import { useAndroidBackButton } from './useAndroidBackButton.js';
import { useNativeDeepLinks } from './useNativeDeepLinks.js';

export function AppNativeBridge(): null {
  const navigate = useNavigate();

  useNativeDeepLinks();
  useAndroidBackButton();

  useEffect(() => {
    if (!isNativePlatform()) return;
    void SplashScreen.hide().catch(() => undefined);
    return attachFcmTapListener((route) => {
      void navigate(route);
    });
  }, [navigate]);

  useAppVisibility({
    onPause: useCallback(() => {
      getBoardAudio().suspendForBackground?.();
    }, []),
    onResume: useCallback(() => {
      getBoardAudio().resumeFromBackground?.();
    }, []),
  });

  return null;
}
