import { useCallback, useEffect, useRef, useState } from 'react';
import { findMissedClosableSquare, type GameState, type Point } from '@fourandsquare/game-core';
import { MASCOT_BUBBLE_AUTO_HIDE_MS } from '../config/mascotConfig.js';
import type { MascotTriggerKind } from '../services/mascotCoachPolicy.js';
import { isIntroSeen, markIntroSeen } from '../storage/tutorialStorage.js';
import {
  resolveIdleHint,
  resolvePostAiHint,
  tryBuildTrigger,
  type ActiveMascotHint,
  type MascotRuntimeRefs,
} from './mascotCoachHelpers.js';

export type { ActiveMascotHint } from './mascotCoachHelpers.js';

export interface UseMascotCoachParams {
  readonly gameState: GameState;
  readonly aiThinking: boolean;
  readonly enabled: boolean;
  readonly isTutorialActive: boolean;
}

function useMascotIdleTimer(
  params: UseMascotCoachParams,
  refs: MascotRuntimeRefs,
  showHint: (h: ActiveMascotHint) => void,
): void {
  const canTick =
    params.enabled &&
    !params.isTutorialActive &&
    !params.gameState.endResult.isGameOver &&
    !params.aiThinking;
  useEffect(() => {
    if (!canTick) return;
    const id = setInterval(() => {
      const next = resolveIdleHint({ gameState: params.gameState, config: params, refs });
      if (next) showHint(next);
    }, 500);
    return () => clearInterval(id);
  }, [canTick, params, refs, showHint]);
}

function useHumanMoveEvaluator(
  params: UseMascotCoachParams,
  refs: MascotRuntimeRefs,
  showHint: (h: ActiveMascotHint) => void,
  clearBubble: () => void,
) {
  return useCallback(
    (stateBefore: GameState, move: Point, closedSquaresCount: number) => {
      refs.idleMsRef.current = 0;
      if (refs.activeRef.current?.kind === 'idle_8s') clearBubble();
      if (!params.enabled || params.isTutorialActive) return;
      const missed = findMissedClosableSquare(stateBefore, move, 'player1');
      if (!missed) {
        if (closedSquaresCount > 0) refs.streakRef.current += 1;
        return;
      }
      refs.streakRef.current = 0;
      const kind: MascotTriggerKind = missed.isNested ? 'missed_nested' : 'missed_square';
      const next = tryBuildTrigger({
        kind,
        config: params,
        refs,
        point: missed.point,
        square: missed.corners,
      });
      if (next) showHint(next);
    },
    [clearBubble, params, refs, showHint],
  );
}

function useMascotStateRefs() {
  const [active, setActive] = useState<ActiveMascotHint | null>(null);
  const lastShownAtRef = useRef<number | null>(null);
  const streakRef = useRef(0);
  const idleMsRef = useRef(0);
  const activeRef = useRef<ActiveMascotHint | null>(null);
  activeRef.current = active;
  const refs: MascotRuntimeRefs = { lastShownAtRef, streakRef, idleMsRef, activeRef };
  const showHint = useCallback((hint: ActiveMascotHint) => setActive(hint), []);
  const clearBubble = useCallback(() => {
    idleMsRef.current = 0;
    setActive(null);
  }, []);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setActive(null), MASCOT_BUBBLE_AUTO_HIDE_MS);
    return () => clearTimeout(t);
  }, [active]);
  return { active, refs, showHint, clearBubble };
}

export function useMascotCoach(params: UseMascotCoachParams) {
  const { active, refs, showHint, clearBubble } = useMascotStateRefs();
  useMascotIdleTimer(params, refs, showHint);
  const evaluateHumanMove = useHumanMoveEvaluator(params, refs, showHint, clearBubble);
  const evaluatePostAiTurn = useCallback(
    (nextState: GameState) => {
      const next = resolvePostAiHint({ nextState, config: params, refs });
      if (next) showHint(next);
    },
    [params, refs, showHint],
  );
  const triggerFirstBonus = useCallback(() => {
    if (!params.enabled || isIntroSeen('mascot-first-bonus')) return;
    const next = tryBuildTrigger({
      kind: 'first_bonus',
      config: params,
      refs,
      point: null,
      square: null,
    });
    if (next) {
      void markIntroSeen('mascot-first-bonus');
      showHint(next);
    }
  }, [params, refs, showHint]);
  return { active, clearBubble, triggerFirstBonus, evaluateHumanMove, evaluatePostAiTurn };
}
