import { useEffect, useRef } from 'react';
import type { Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useMascotCoach } from '../hooks/useMascotCoach.js';
import type { useNewRulePrompt } from '../hooks/useNewRulePrompt.js';
import type { AdventureLevel } from '../model/types.js';

export interface BoardInteractiveGuidesParams {
  readonly level: AdventureLevel;
  readonly session: ReturnType<typeof useGameSession>;
  readonly newRule: ReturnType<typeof useNewRulePrompt>;
  readonly isOpponentIntroPending: boolean;
  readonly isCoachWelcomePending: boolean;
  readonly isTutorialActive: boolean;
}

export function useBoardInteractiveGuides(params: BoardInteractiveGuidesParams) {
  const { level, session, newRule, isOpponentIntroPending, isCoachWelcomePending } = params;
  const coachEnabled = useSettingsStore((s) => s.coachEnabled);

  const mascot = useMascotCoach({
    levelNumber: level.number,
    gameState: session.state,
    aiThinking: session.aiThinking,
    enabled:
      coachEnabled && !newRule.isPending && !isCoachWelcomePending && !isOpponentIntroPending,
    isTutorialActive: params.isTutorialActive,
  });

  const prevAiThinkingRef = useRef(false);
  useEffect(() => {
    if (prevAiThinkingRef.current && !session.aiThinking) {
      mascot.evaluatePostAiTurn(session.state);
    }
    prevAiThinkingRef.current = session.aiThinking;
  }, [mascot, session.aiThinking, session.state]);

  const prevBonusCountRef = useRef(0);
  useEffect(() => {
    const count = session.bonusState.bonusUsed.length;
    if (count > prevBonusCountRef.current) mascot.triggerFirstBonus();
    prevBonusCountRef.current = count;
  }, [mascot, session.bonusState.bonusUsed.length]);

  return { newRule, mascot, coachEnabled };
}

function computeCanvasDisabled(params: {
  readonly session: ReturnType<typeof useGameSession>;
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending: boolean;
  readonly isCoachWelcomePending: boolean;
  readonly isGuidedTransitioning: boolean;
}): boolean {
  const blockedByOverlay =
    params.isEntranceAnimating ||
    params.isOpponentIntroPending ||
    params.isCoachWelcomePending ||
    params.guides.newRule.isPending ||
    params.isGuidedTransitioning;
  return blockedByOverlay || params.session.aiThinking || params.session.status !== 'playing';
}

export function resolveCanvasDisplayState(params: {
  readonly session: ReturnType<typeof useGameSession>;
  readonly coach: { readonly hintPoint: Point | null; readonly pulsingCells: readonly Point[] };
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly handlePlay: (pt: Point) => void;
  readonly lockThreatPoints?: readonly Point[];
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending: boolean;
  readonly isCoachWelcomePending: boolean;
  readonly isGuidedTransitioning: boolean;
}) {
  const { session, coach, guides, handlePlay, lockThreatPoints = [] } = params;
  return {
    state: session.state,
    onPlay: handlePlay,
    disabled: computeCanvasDisabled(params),
    isBonusTurn: session.isBonusTurn,
    lastAiMove: session.lastAiMove,
    hintPoint: coach.hintPoint ?? guides.mascot.active?.hintPoint,
    hintSquare: guides.mascot.active?.hintSquare,
    pulsingCells: lockThreatPoints.length > 0 ? lockThreatPoints : coach.pulsingCells,
  };
}
