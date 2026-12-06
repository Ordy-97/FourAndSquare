import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { applyMove, type GameState, type Point } from '@fourandsquare/game-core';
import {
  GUIDED_REFUSED_SHAKE_MS,
  SQUARE_FORMED_DURATION_MS,
  SQUARE_SIZE_LABEL_DURATION_MS,
  type BoardAnimation,
} from '../../board/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { isIntroSeen, markIntroSeen } from '../storage/tutorialStorage.js';
import {
  createInitialNestedDemoState,
  NESTED_DEMO_AI_POINT,
  NESTED_DEMO_INNER_CORNERS,
  NESTED_DEMO_PULSING_TARGETS,
  NESTED_DEMO_TARGET_POINT,
} from './nestedSquareDemoConfig.js';

export type NestedDemoPhase = 'ai_closing' | 'player_closing' | 'celebrating' | 'done';

function emitSquareSizeLabel(
  squares: GameState['completedSquares'],
  addAnimation: (a: BoardAnimation) => void,
): void {
  for (const sq of squares) {
    if (sq.size >= 2) {
      addAnimation({
        type: 'square_size_label',
        square: sq,
        startMs: Date.now(),
        durationMs: SQUARE_SIZE_LABEL_DURATION_MS,
      });
    }
  }
}

function useDemoPhaseEffects(p: {
  readonly enabled: boolean;
  readonly shouldRun: boolean;
  readonly phase: NestedDemoPhase;
  readonly state: GameState;
  readonly setPhase: (next: NestedDemoPhase) => void;
  readonly setState: (next: GameState) => void;
  readonly addAnimation: (a: BoardAnimation) => void;
}): void {
  const { enabled, shouldRun, phase, state, setPhase, setState, addAnimation } = p;
  const stateRef = useRef(state);
  stateRef.current = state;
  const animRef = useRef(addAnimation);
  animRef.current = addAnimation;

  useEffect(() => {
    if (!enabled || !shouldRun || phase !== 'ai_closing') return;
    const t = setTimeout(() => {
      const res = applyMove(stateRef.current, NESTED_DEMO_AI_POINT);
      setState({ ...res.state, activePlayer: 'player1' });
      animRef.current({
        type: 'point_placed',
        point: NESTED_DEMO_AI_POINT,
        startMs: Date.now(),
        durationMs: 150,
      });
      emitSquareSizeLabel(res.newSquares, animRef.current);
      setPhase('player_closing');
    }, 450);
    return () => clearTimeout(t);
  }, [enabled, shouldRun, phase, setPhase, setState]);

  useEffect(() => {
    if (phase !== 'celebrating') return;
    const t = setTimeout(() => setPhase('done'), 700);
    return () => clearTimeout(t);
  }, [phase, setPhase]);
}

function resolveDemoBubble(phase: NestedDemoPhase): string | null {
  if (phase === 'player_closing') return 'adventure.tutorial.mascotNestedReady';
  if (phase === 'celebrating') return 'adventure.tutorial.mascotNestedDone';
  return null;
}

function useNestedDemoTapHandler(input: {
  readonly phase: NestedDemoPhase;
  readonly state: GameState;
  readonly addAnimation: (anim: BoardAnimation) => void;
  readonly setState: (s: GameState) => void;
  readonly setPhase: (p: NestedDemoPhase) => void;
}) {
  const { phase, state, addAnimation, setState, setPhase } = input;
  return useCallback(
    (point: Point) => {
      if (phase !== 'player_closing') return;
      if (
        point.row !== NESTED_DEMO_TARGET_POINT.row ||
        point.col !== NESTED_DEMO_TARGET_POINT.col
      ) {
        addAnimation({
          type: 'point_shake',
          point,
          startMs: Date.now(),
          durationMs: GUIDED_REFUSED_SHAKE_MS,
        });
        return;
      }
      const res = applyMove(state, point);
      setState(res.state);
      const sq = res.newSquares[0];
      if (sq)
        addAnimation({
          type: 'square_formed',
          square: sq,
          startMs: Date.now(),
          durationMs: SQUARE_FORMED_DURATION_MS,
        });
      void markIntroSeen('nested-square-intro');
      setPhase('celebrating');
    },
    [addAnimation, phase, setPhase, setState, state],
  );
}

export function useNestedSquareDemo(
  levelNumber: number,
  enabled: boolean,
  addAnimation: (anim: BoardAnimation) => void,
) {
  const [shouldRun] = useState(
    () =>
      levelNumber === 5 &&
      !useEconomyStore.getState().completedLevels['5'] &&
      !isIntroSeen('nested-square-intro'),
  );
  const [phase, setPhase] = useState<NestedDemoPhase>(() => (shouldRun ? 'ai_closing' : 'done'));
  const [state, setState] = useState<GameState>(createInitialNestedDemoState);
  useDemoPhaseEffects({ enabled, shouldRun, phase, state, setPhase, setState, addAnimation });
  const handleTap = useNestedDemoTapHandler({ phase, state, addAnimation, setState, setPhase });
  const isPlayerStep = phase === 'player_closing';
  return useMemo(
    () => ({
      isActive: shouldRun && phase !== 'done',
      phase,
      state,
      handleTap,
      hintPoint: isPlayerStep ? NESTED_DEMO_TARGET_POINT : null,
      hintSquare: isPlayerStep ? NESTED_DEMO_INNER_CORNERS : null,
      pulsingCells: isPlayerStep ? NESTED_DEMO_PULSING_TARGETS : ([] as readonly Point[]),
      bubbleKey: resolveDemoBubble(phase),
      completedRecently: phase === 'celebrating',
      completedMessageKey: phase === 'celebrating' ? 'adventure.tutorial.mascotNestedDone' : null,
    }),
    [handleTap, isPlayerStep, phase, shouldRun, state],
  );
}
