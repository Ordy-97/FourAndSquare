import { useCallback, useMemo, useState } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { analyticsService } from '../../../services/analyticsService.js';
import { createEffectsHandler, getBoardAudio, useAnimationEngine } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';

export function useSalonEffects() {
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
        onTacticalMove: (type) => {
          analyticsService.track({
            eventName: 'tactical_feedback_shown',
            properties: { type },
          });
        },
        soundEnabled: () => useSettingsStore.getState().soundEnabled,
        hapticsEnabled: () => useSettingsStore.getState().hapticsEnabled,
      }),
    [audio, haptics, addAnimation],
  );

  return { animations, effectsHandler };
}
