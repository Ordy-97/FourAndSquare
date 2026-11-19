import {
  useCallback,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from 'react';
import type {
  BonusId,
  BonusSessionState,
  GameState,
  LevelConfig,
  LevelConfigInput,
  Point,
} from '@fourandsquare/game-core';
import { applyThaw, createGame, initBonusSession } from '@fourandsquare/game-core';
import type { GameSessionPorts, SessionStatus } from './types.js';
import { clearSessionTimers, clearThawTimer, type TimerRefs } from './sessionTimers.js';

interface SessionActionParams {
  readonly config: LevelConfig | LevelConfigInput;
  readonly vsAi: boolean;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly status: SessionStatus;
  readonly state: GameState;
  readonly aiThinking: boolean;
  readonly timerRefs: TimerRefs;
  readonly ports: GameSessionPorts;
  readonly handleMove: (pt: Point) => void;
  readonly setState: (state: GameState) => void;
  readonly setStatus: (status: SessionStatus) => void;
  readonly setAiThinking: (thinking: boolean) => void;
  readonly setRemainingMs: (ms: number | null) => void;
  readonly setIsBonusTurn?: (isBonus: boolean) => void;
  readonly setLastAiMove?: (pt: Point | null) => void;
  readonly setBonusState: Dispatch<SetStateAction<BonusSessionState>>;
  readonly equippedBonuses?: readonly (BonusId | null)[];
  readonly lastExtraTurnRef: MutableRefObject<boolean>;
  readonly turnStartTimeRef: MutableRefObject<number>;
}

function usePlayAction(params: SessionActionParams) {
  const { status, state, aiThinking, vsAi, handleMove, setState, timerRefs, ports } = params;
  return useCallback(
    (pt: Point) => {
      if (status !== 'playing' || state.endResult.isGameOver || aiThinking) return;
      if (vsAi && state.activePlayer === 'player2') return;
      if (
        (state.pendingThawCount ?? 0) > 0 &&
        state.iceDots?.some((ic) => ic.row === pt.row && ic.col === pt.col)
      ) {
        clearThawTimer(timerRefs, ports.scheduler);
        setState(applyThaw(state, pt).state);
        return;
      }
      handleMove(pt);
    },
    [aiThinking, handleMove, ports.scheduler, setState, state, status, timerRefs, vsAi],
  );
}

function resetSessionState(params: SessionActionParams): void {
  const {
    config,
    isChrono,
    turnDurationMs,
    timerRefs,
    ports,
    setState,
    setStatus,
    setAiThinking,
    setRemainingMs,
    setIsBonusTurn,
    setLastAiMove,
    setBonusState,
    equippedBonuses,
    lastExtraTurnRef,
    turnStartTimeRef,
  } = params;

  clearSessionTimers(timerRefs, ports.scheduler);
  lastExtraTurnRef.current = false;
  setIsBonusTurn?.(false);
  setLastAiMove?.(null);
  turnStartTimeRef.current = ports.clock.now();
  setState(createGame(config));
  setStatus('playing');
  setAiThinking(false);
  setBonusState(initBonusSession(config, equippedBonuses));
  if (isChrono) setRemainingMs(turnDurationMs);
}

function useRestartAction(params: SessionActionParams) {
  const paramsRef = useRef(params);
  paramsRef.current = params;
  return useCallback(() => resetSessionState(paramsRef.current), []);
}

export function useSessionActions(params: SessionActionParams) {
  const play = usePlayAction(params);
  const restart = useRestartAction(params);
  return { play, restart };
}
