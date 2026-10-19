import { useCallback, useMemo, useState } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useAnimationEngine } from '../animations/index.js';
import { getBoardAudio } from '../audio/index.js';
import { createEffectsHandler } from '../effects/index.js';

export function usePlaygroundEffects() {
  const [, setFrameTick] = useState(0);
  const triggerRender = useCallback(() => setFrameTick((t) => t + 1), []);
  const { animations, addAnimation } = useAnimationEngine(triggerRender);

  const audio = useMemo(() => getBoardAudio(), []);
  const haptics = capacitorHapticsPort;

  const effectsHandler = useMemo(
    () =>
      createEffectsHandler({
        audio,
        haptics,
        triggerAnimation: addAnimation,
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, haptics, addAnimation],
  );

  return { animations, effectsHandler };
}
