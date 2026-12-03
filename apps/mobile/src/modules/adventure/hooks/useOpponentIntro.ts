import { useCallback, useEffect, useRef, useState } from 'react';
import { analyticsService } from '../../../services/analyticsService.js';
import { OPPONENT_INTRO_DURATION_MS } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';
import { isIntroSeen, loadTutorialData, markIntroSeen } from '../storage/tutorialStorage.js';

export function useOpponentIntro(level: AdventureLevel) {
  const introKey = level.opponentIntroKey;
  const [isVisible, setIsVisible] = useState(false);
  const [isChecking, setIsChecking] = useState(Boolean(introKey));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsVisible(false);
  }, []);

  useEffect(() => {
    if (!introKey) {
      setIsChecking(false);
      return;
    }
    let mounted = true;
    void loadTutorialData().then(() => {
      if (!mounted) return;
      const seen = isIntroSeen(introKey);
      setIsChecking(false);
      if (seen) return;
      setIsVisible(true);
      void markIntroSeen(introKey);
      analyticsService.track({
        eventName: 'opponent_intro_seen',
        properties: { levelId: level.id },
      });
      timerRef.current = setTimeout(() => {
        if (mounted) setIsVisible(false);
      }, OPPONENT_INTRO_DURATION_MS);
    });
    return () => {
      mounted = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [introKey, level.id]);

  return { isVisible, isPending: isChecking || isVisible, dismiss };
}
