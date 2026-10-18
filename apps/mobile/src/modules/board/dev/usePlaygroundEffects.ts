import { useCallback, useMemo, useRef, useState } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useAnimationEngine } from '../animations/index.js';
import { getBoardAudio } from '../audio/index.js';
import { BONUS_BANNER_DURATION_MS } from '../config/index.js';
import { createEffectsHandler } from '../effects/index.js';

export function usePlaygroundEffects() {
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const bannerTimerRef = useRef<number | null>(null);

  const [, setFrameTick] = useState(0);
  const triggerRender = useCallback(() => setFrameTick((t) => t + 1), []);
  const { animations, addAnimation } = useAnimationEngine(triggerRender);

  const audio = useMemo(() => getBoardAudio(), []);
  const haptics = capacitorHapticsPort;

  const triggerBanner = useCallback(() => {
    setShowBanner(true);
    if (bannerTimerRef.current !== null) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setShowBanner(false);
      bannerTimerRef.current = null;
    }, BONUS_BANNER_DURATION_MS);
  }, []);

  const effectsHandler = useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics,
        triggerAnimation: addAnimation,
        triggerBanner,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, haptics, addAnimation, triggerBanner],
  );

  return { showBanner, animations, effectsHandler };
}
