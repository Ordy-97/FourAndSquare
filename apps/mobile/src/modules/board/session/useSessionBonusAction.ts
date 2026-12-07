import {
  useCallback,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import type {
  BonusCommandResult,
  BonusId,
  BonusSessionState,
  GameState,
  Point,
} from '@fourandsquare/game-core';
import { executeBonus, revertLockBonus } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, type TimerRefs } from './sessionTimers.js';

export interface BonusActionParams {
  readonly stateRef: MutableRefObject<GameState>;
  readonly bonusStateRef: MutableRefObject<BonusSessionState>;
  readonly timerRefs: TimerRefs;
  readonly ports: GameSessionPorts;
  readonly turnStartTimeRef: MutableRefObject<number>;
  readonly isChrono: boolean;
  readonly setState: (state: GameState) => void;
  readonly setStatus: (status: SessionStatus) => void;
  readonly setAiThinking: (thinking: boolean) => void;
  readonly setLastAiMove?: (pt: Point | null) => void;
  readonly setIsBonusTurn?: (isBonus: boolean) => void;
  readonly setBonusState: Dispatch<SetStateAction<BonusSessionState>>;
  readonly setRemainingMs: (ms: number | null) => void;
}

function handleUndoSuccess(params: BonusActionParams, res: BonusCommandResult): void {
  params.setState(res.gameState);
  if (params.timerRefs.aiTimerRef.current !== null) {
    params.ports.scheduler.clearTimeout(params.timerRefs.aiTimerRef.current);
    params.timerRefs.aiTimerRef.current = null;
  }
  params.setAiThinking(false);
  params.setLastAiMove?.(null);
  params.setIsBonusTurn?.(false);
  params.turnStartTimeRef.current = params.ports.clock.now();
}

function applyBonusSuccess(params: BonusActionParams, res: BonusCommandResult): void {
  if (!res.success) return;
  params.setBonusState(res.bonusState);
  if (res.bonusId === 'undo') {
    handleUndoSuccess(params, res);
  } else if (res.bonusId === 'lock') {
    params.setState(res.gameState);
    if (res.gameState.endResult.isGameOver) {
      params.setStatus('game_over');
      clearSessionTimers(params.timerRefs, params.ports.scheduler);
    }
  } else if (
    res.bonusId === 'hourglass' &&
    params.isChrono &&
    params.timerRefs.chronoTimerRef.current !== null
  ) {
    params.ports.scheduler.clearTimeout(params.timerRefs.chronoTimerRef.current);
    params.timerRefs.chronoTimerRef.current = null;
    params.setRemainingMs(null);
  }
}

export function useSessionBonusAction(params: BonusActionParams) {
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const useBonus = useCallback((bonusId: BonusId, targetPoint?: Point): BonusCommandResult => {
    const p = paramsRef.current;
    const cur = p.stateRef.current;
    const bonus = p.bonusStateRef.current;
    const delta = p.ports.clock.now() - p.turnStartTimeRef.current;
    const elapsedMs = (cur.elapsedMs ?? 0) + Math.max(0, delta);

    const res = executeBonus(cur, bonus, bonusId, { targetPoint, elapsedMs });
    applyBonusSuccess(p, res);
    return res;
  }, []);

  const revertLock = useCallback((lockedPoint: Point): void => {
    const p = paramsRef.current;
    const reverted = revertLockBonus(p.stateRef.current, p.bonusStateRef.current, lockedPoint);
    p.setState(reverted.gameState);
    p.setBonusState(reverted.bonusState);
    if (!reverted.gameState.endResult.isGameOver) {
      p.setStatus('playing');
    }
  }, []);

  return { useBonus, revertLock };
}
