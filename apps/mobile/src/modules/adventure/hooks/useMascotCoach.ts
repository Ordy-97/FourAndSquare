import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findMissedClosableSquare,
  type GameState,
  type Point,
  type Square,
} from '@fourandsquare/game-core';
import { MASCOT_BUBBLE_AUTO_HIDE_MS } from '../config/mascotConfig.js';
import type { MascotTriggerKind } from '../services/mascotCoachPolicy.js';
import { isIntroSeen, markIntroSeen } from '../storage/tutorialStorage.js';
import {
  closedAnyNestedSquare,
  resolveIdleHint,
  resolveLevel5LiveHint,
  resolvePostAiHint,
  tryBuildTrigger,
  type ActiveMascotHint,
  type MascotRuntimeRefs,
} from './mascotCoachHelpers.js';

export type { ActiveMascotHint } from './mascotCoachHelpers.js';

export interface UseMascotCoachParams {
  readonly levelNumber: number;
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

function useMascotStateRefs() {
  const [active, setActive] = useState<ActiveMascotHint | null>(null);
  const [happyClosedNested, setHappyClosedNested] = useState<boolean | null>(null);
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
  const triggerHappyMood = useCallback((v: boolean) => setHappyClosedNested(v), []);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setActive(null), MASCOT_BUBBLE_AUTO_HIDE_MS);
    return () => clearTimeout(t);
  }, [active]);
  useEffect(() => {
    if (happyClosedNested === null) return;
    const t = setTimeout(() => setHappyClosedNested(null), 1500);
    return () => clearTimeout(t);
  }, [happyClosedNested]);
  return { active, happyClosedNested, refs, showHint, clearBubble, triggerHappyMood };
}

function useHumanMoveCallback(
  params: UseMascotCoachParams,
  st: ReturnType<typeof useMascotStateRefs>,
) {
  return useCallback(
    (stateBefore: GameState, move: Point, closedSquares: readonly Square[]) => {
      st.refs.idleMsRef.current = 0;
      if (st.refs.activeRef.current?.kind === 'idle_8s') st.clearBubble();
      if (closedSquares.length > 0) {
        st.triggerHappyMood(closedAnyNestedSquare(closedSquares, stateBefore.completedSquares));
      }
      if (!params.enabled || params.isTutorialActive) return;
      const missed = findMissedClosableSquare(stateBefore, move, 'player1');
      if (!missed) {
        if (closedSquares.length > 0) st.refs.streakRef.current += 1;
        return;
      }
      st.refs.streakRef.current = 0;
      const kind: MascotTriggerKind = missed.isNested ? 'missed_nested' : 'missed_square';
      const next = tryBuildTrigger({
        kind,
        config: params,
        refs: st.refs,
        point: missed.point,
        square: missed.corners,
      });
      if (next) st.showHint(next);
    },
    [params, st],
  );
}

function useMascotActionCallbacks(
  params: UseMascotCoachParams,
  st: ReturnType<typeof useMascotStateRefs>,
) {
  const evaluateHumanMove = useHumanMoveCallback(params, st);
  const evaluatePostAiTurn = useCallback(
    (nextState: GameState) => {
      const next = resolvePostAiHint({ nextState, config: params, refs: st.refs });
      if (next) st.showHint(next);
    },
    [params, st],
  );
  const triggerFirstBonus = useCallback(() => {
    if (!params.enabled || isIntroSeen('mascot-first-bonus')) return;
    const next = tryBuildTrigger({
      kind: 'first_bonus',
      config: params,
      refs: st.refs,
      point: null,
      square: null,
    });
    if (next) {
      void markIntroSeen('mascot-first-bonus');
      st.showHint(next);
    }
  }, [params, st]);
  return { evaluateHumanMove, evaluatePostAiTurn, triggerFirstBonus };
}

export function useMascotCoach(params: UseMascotCoachParams) {
  const st = useMascotStateRefs();
  useMascotIdleTimer(params, st.refs, st.showHint);
  const actions = useMascotActionCallbacks(params, st);
  const liveLvl5 = useMemo(() => resolveLevel5LiveHint(params), [params]);
  return {
    active: st.active ?? liveLvl5,
    happyClosedNested: st.happyClosedNested,
    clearBubble: st.clearBubble,
    ...actions,
  };
}
