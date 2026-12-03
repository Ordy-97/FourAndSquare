import { useCallback, useEffect, useRef, useState } from 'react';
import type { TacticalMoveType } from '@fourandsquare/game-core';
import { analyticsService } from '../../../services/analyticsService.js';
import { TACTICAL_COACH_BUBBLE_DURATION_MS, TACTICAL_FEEDBACK_CONFIG } from '../config/index.js';
import { isIntroSeen, loadTutorialData, markIntroSeen } from '../storage/tutorialStorage.js';

export function useTacticalCoach(levelNumber: number) {
  const [bubbleKey, setBubbleKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void loadTutorialData();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const clearTacticalBubble = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setBubbleKey(null);
  }, []);

  const handleTacticalMove = useCallback((type: TacticalMoveType) => {
    analyticsService.track({
      eventName: 'tactical_feedback_shown',
      properties: { type },
    });
    const introKey =
      type === 'block'
        ? TACTICAL_FEEDBACK_CONFIG.blockIntroKey
        : TACTICAL_FEEDBACK_CONFIG.forkIntroKey;
    if (isIntroSeen(introKey)) return;
    void markIntroSeen(introKey);
    setBubbleKey(
      type === 'block' ? 'adventure.tutorial.firstBlock' : 'adventure.tutorial.firstFork',
    );
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setBubbleKey(null);
    }, TACTICAL_COACH_BUBBLE_DURATION_MS);
  }, []);

  const tacticalFeedback = {
    block: levelNumber >= TACTICAL_FEEDBACK_CONFIG.blockMinLevel,
    fork: levelNumber >= TACTICAL_FEEDBACK_CONFIG.forkMinLevel,
  };

  return {
    tacticalFeedback,
    tacticalBubbleKey: bubbleKey,
    clearTacticalBubble,
    handleTacticalMove,
  };
}
