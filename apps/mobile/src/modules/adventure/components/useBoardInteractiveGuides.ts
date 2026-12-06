import { useEffect, useRef } from 'react';
import type { Point } from '@fourandsquare/game-core';
import type { useGameSession } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useMascotCoach } from '../hooks/useMascotCoach.js';
import { useNewRulePrompt } from '../hooks/useNewRulePrompt.js';
import type { AdventureLevel } from '../model/types.js';

export interface BoardInteractiveGuidesParams {
  readonly level: AdventureLevel;
  readonly session: ReturnType<typeof useGameSession>;
  readonly isOpponentIntroPending: boolean;
  readonly isCoachWelcomePending: boolean;
  readonly isTutorialActive: boolean;
}

export function useBoardInteractiveGuides(params: BoardInteractiveGuidesParams) {
  const { level, session, isOpponentIntroPending, isCoachWelcomePending } = params;
  const coachEnabled = useSettingsStore((s) => s.coachEnabled);
  const newRule = useNewRulePrompt(level);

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

export function resolveCanvasDisplayState(params: {
  readonly session: ReturnType<typeof useGameSession>;
  readonly coach: { readonly hintPoint: Point | null; readonly pulsingCells: readonly Point[] };
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly handlePlay: (pt: Point) => void;
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending: boolean;
  readonly isCoachWelcomePending: boolean;
  readonly isGuidedTransitioning: boolean;
}) {
  const { session, coach, guides, handlePlay } = params;
  const blocked =
    params.isEntranceAnimating ||
    params.isOpponentIntroPending ||
    params.isCoachWelcomePending ||
    guides.newRule.isPending ||
    params.isGuidedTransitioning;
  const gameplayLocked = session.aiThinking || session.status !== 'playing';
  return {
    state: session.state,
    onPlay: handlePlay,
    disabled: blocked || gameplayLocked,
    isBonusTurn: session.isBonusTurn,
    lastAiMove: session.lastAiMove,
    hintPoint: coach.hintPoint ?? guides.mascot.active?.hintPoint,
    hintSquare: guides.mascot.active?.hintSquare,
    pulsingCells: coach.pulsingCells,
  };
}
