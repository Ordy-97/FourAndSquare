import { useEffect, useRef } from 'react';
import type { Point } from '@fourandsquare/game-core';
import type { BoardAnimation, useGameSession } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useMascotCoach } from '../hooks/useMascotCoach.js';
import { useNestedSquareDemo } from '../hooks/useNestedSquareDemo.js';
import { useNewRulePrompt } from '../hooks/useNewRulePrompt.js';
import type { AdventureLevel } from '../model/types.js';

export interface BoardInteractiveGuidesParams {
  readonly level: AdventureLevel;
  readonly session: ReturnType<typeof useGameSession>;
  readonly addAnimation: (anim: BoardAnimation) => void;
  readonly isEntranceAnimating?: boolean;
  readonly isOpponentIntroPending: boolean;
  readonly isTutorialActive: boolean;
}

export function useBoardInteractiveGuides(params: BoardInteractiveGuidesParams) {
  const { level, session, addAnimation, isEntranceAnimating, isOpponentIntroPending } = params;
  const coachEnabled = useSettingsStore((s) => s.coachEnabled);
  const newRule = useNewRulePrompt(level);
  const demoEnabled = !isEntranceAnimating && !isOpponentIntroPending && !newRule.isPending;
  const nestedDemo = useNestedSquareDemo(level.number, demoEnabled, addAnimation);

  const mascot = useMascotCoach({
    gameState: session.state,
    aiThinking: session.aiThinking,
    enabled: coachEnabled && !nestedDemo.isActive && !newRule.isPending,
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

  return { newRule, nestedDemo, mascot, coachEnabled };
}

interface CanvasDisplayParams {
  readonly session: ReturnType<typeof useGameSession>;
  readonly coach: { readonly hintPoint: Point | null; readonly pulsingCells: readonly Point[] };
  readonly guides: ReturnType<typeof useBoardInteractiveGuides>;
  readonly handlePlay: (pt: Point) => void;
  readonly isEntranceAnimating: boolean;
  readonly isOpponentIntroPending: boolean;
  readonly isGuidedTransitioning: boolean;
}

function resolveDemoCanvasState(
  demo: ReturnType<typeof useBoardInteractiveGuides>['nestedDemo'],
  blocked: boolean,
) {
  return {
    state: demo.state,
    onPlay: demo.handleTap,
    disabled: blocked,
    isBonusTurn: false,
    lastAiMove: null,
    hintPoint: demo.hintPoint,
    hintSquare: demo.hintSquare,
    pulsingCells: demo.pulsingCells,
  };
}

function resolveLiveCanvasState(params: CanvasDisplayParams, blocked: boolean) {
  const { session, coach, guides, handlePlay } = params;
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

export function resolveCanvasDisplayState(params: CanvasDisplayParams) {
  const blocked =
    params.isEntranceAnimating ||
    params.isOpponentIntroPending ||
    params.guides.newRule.isPending ||
    params.isGuidedTransitioning;
  if (params.guides.nestedDemo.isActive) {
    return resolveDemoCanvasState(params.guides.nestedDemo, blocked);
  }
  return resolveLiveCanvasState(params, blocked);
}
