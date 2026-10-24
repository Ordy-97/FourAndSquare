import { useCallback, useEffect, useReducer, type Dispatch } from 'react';
import type { GameState, Point, Square } from '@fourandsquare/game-core';
import { getHint } from '@fourandsquare/game-core';
import type { BoardAnimation } from '../../board/index.js';
import type { AdventureLevel } from '../model/types.js';
import {
  coachReducer,
  getActiveBubbleKey,
  getCurrentStep,
  initCoachMachine,
  type CoachMachineEvent,
  type CoachMachineState,
} from '../services/coachMachine.js';
import { evaluateStepProgress } from '../services/stepProgressEvaluator.js';
import { isIntroSeen, loadTutorialData, markIntroSeen } from '../storage/tutorialStorage.js';
import { handlePostMoveEffects } from './coachEffects.js';

export interface CoachMoveParams {
  readonly move: Point;
  readonly stateBefore: GameState;
  readonly newSquares: readonly Square[];
  readonly isHuman: boolean;
}

export interface UseCoachParams {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly onTriggerAnimation?: (anim: BoardAnimation) => void;
  readonly isGameOver: boolean;
  readonly initialShowRing?: boolean;
  readonly enabled?: boolean;
}

function useCoachStorage(
  level: AdventureLevel,
  dispatch: Dispatch<CoachMachineEvent>,
  initialShowRing?: boolean,
): void {
  useEffect(() => {
    let mounted = true;
    void loadTutorialData().then((data) => {
      if (!mounted) return;
      const introSeen = level.introBubbleKey ? isIntroSeen(level.introBubbleKey) : true;
      dispatch({
        type: 'INITIALIZE',
        completedStepIds: data.completedStepIds,
        isIntroSeen: introSeen,
        initialShowRing,
      });
      if (!introSeen && level.introBubbleKey) {
        void markIntroSeen(level.introBubbleKey);
      }
    });
    return () => {
      mounted = false;
    };
  }, [level, dispatch, initialShowRing]);
}

function useCoachTicker(
  isGameOver: boolean,
  dispatch: Dispatch<CoachMachineEvent>,
  enabled = true,
): void {
  useEffect(() => {
    if (isGameOver || !enabled) return;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK', deltaMs: 200 });
    }, 200);
    return () => clearInterval(interval);
  }, [isGameOver, enabled, dispatch]);

  useEffect(() => {
    const handleVis = () => dispatch({ type: document.hidden ? 'PAUSE' : 'RESUME' });
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, [dispatch]);
}

function useCoachMoveHandler(
  state: CoachMachineState,
  dispatch: Dispatch<CoachMachineEvent>,
  onTriggerAnimation?: (anim: BoardAnimation) => void,
) {
  return useCallback(
    (params: CoachMoveParams) => {
      const step = getCurrentStep(state);
      if (!step) {
        dispatch({ type: 'INTERACTION' });
        return;
      }
      const evalRes = evaluateStepProgress({
        step,
        stateBefore: params.stateBefore,
        move: params.move,
        newSquares: params.newSquares,
        player: 'player1',
        isHuman: params.isHuman,
      });

      dispatch({
        type: 'MOVE_EVALUATED',
        point: params.move,
        isHuman: params.isHuman,
        advances: evalRes.advances,
        completesStep: evalRes.completesStep,
      });

      handlePostMoveEffects(params, evalRes, step.id, { dispatch, onTriggerAnimation });
    },
    [state, dispatch, onTriggerAnimation],
  );
}

export function useCoach(params: UseCoachParams) {
  const { level, gameState, onTriggerAnimation, isGameOver, initialShowRing } = params;
  const [state, dispatch] = useReducer(
    coachReducer,
    {
      steps: level.tutorial,
      completedStepIds: [],
      introBubbleKey: level.introBubbleKey,
      initialShowRing,
    },
    initCoachMachine,
  );

  useCoachStorage(level, dispatch, initialShowRing);
  useCoachTicker(isGameOver, dispatch, params.enabled ?? true);
  const handleMovePlayed = useCoachMoveHandler(state, dispatch, onTriggerAnimation);

  const step = getCurrentStep(state);
  const hintPoint =
    state.showRing && step && !isGameOver
      ? (getHint(gameState, 'player1', step.intent)?.point ?? null)
      : null;

  return {
    hintPoint,
    bubbleKey: getActiveBubbleKey(state),
    completedRecently: state.completedRecently,
    isTutorialActive: Boolean(step),
    onUserInteraction: () => dispatch({ type: 'INTERACTION' }),
    handleMovePlayed,
  };
}
