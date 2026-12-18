import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  BonusId,
  BonusSessionState,
  GameState,
  LevelConfig,
  LevelConfigInput,
  Point,
} from '@fourandsquare/game-core';
import { createGame, initBonusSession } from '@fourandsquare/game-core';
import type { TimerRefs } from './sessionTimers.js';
import type { SessionStatus } from './types.js';

function createInitialSession(
  config: LevelConfig | LevelConfigInput,
  turnDurationMs: number,
  equipped?: readonly (BonusId | null)[],
) {
  const game = createGame(config);
  const isChrono = game.config.mode === 'chronoTurn';
  return {
    game,
    remaining: isChrono ? turnDurationMs : null,
    bonuses: initBonusSession(config, equipped),
  };
}

interface SyncSetters {
  readonly setState: (s: GameState) => void;
  readonly setStatus: (s: SessionStatus) => void;
  readonly setAiThinking: (b: boolean) => void;
  readonly setIsBonusTurn: (b: boolean) => void;
  readonly setLastAiMove: (p: Point | null) => void;
  readonly setRemainingMs: (ms: number | null) => void;
  readonly setBonusState: (bs: BonusSessionState) => void;
}

function useConfigSync(
  configKey: string,
  init: ReturnType<typeof createInitialSession>,
  setters: SyncSetters,
): void {
  const prevKeyRef = useRef(configKey);
  useEffect(() => {
    if (prevKeyRef.current !== configKey) {
      prevKeyRef.current = configKey;
      setters.setState(init.game);
      setters.setStatus('playing');
      setters.setAiThinking(false);
      setters.setIsBonusTurn(false);
      setters.setLastAiMove(null);
      setters.setRemainingMs(init.remaining);
      setters.setBonusState(init.bonuses);
    }
  }, [configKey, init, setters]);
}

function useSessionCoreState(init: ReturnType<typeof createInitialSession>) {
  const [state, setState] = useState(() => init.game);
  const isChrono = state.config.mode === 'chronoTurn';
  const [status, setStatus] = useState<SessionStatus>('playing');
  const [aiThinking, setAiThinking] = useState(false);
  const [isBonusTurn, setIsBonusTurn] = useState(false);
  const [lastAiMove, setLastAiMove] = useState<Point | null>(null);
  const [remainingMs, setRemainingMs] = useState<number | null>(() => init.remaining);
  const [bonusState, setBonusState] = useState<BonusSessionState>(() => init.bonuses);
  return {
    state,
    setState,
    status,
    setStatus,
    aiThinking,
    setAiThinking,
    isBonusTurn,
    setIsBonusTurn,
    remainingMs,
    setRemainingMs,
    isChrono,
    lastAiMove,
    setLastAiMove,
    bonusState,
    setBonusState,
  };
}

export function useSessionState(
  config: LevelConfig | LevelConfigInput,
  turnDurationMs: number,
  equippedBonuses?: readonly (BonusId | null)[],
  stageKey?: string | number,
) {
  const init = useMemo(
    () => createInitialSession(config, turnDurationMs, equippedBonuses),
    [config, turnDurationMs, equippedBonuses],
  );
  const core = useSessionCoreState(init);
  const sizeKey = `${config.squareSizes?.min ?? 1}-${config.squareSizes?.max ?? ''}`;
  const configKey = `${config.nbRow}x${config.nbCol}:${sizeKey}:${config.mode}:${config.totalPoint ?? ''}:${config.turnTimer ?? ''}:${config.iaLevel ?? ''}:${stageKey ?? ''}`;
  const setters = useMemo(
    () => ({
      setState: core.setState,
      setStatus: core.setStatus,
      setAiThinking: core.setAiThinking,
      setIsBonusTurn: core.setIsBonusTurn,
      setLastAiMove: core.setLastAiMove,
      setRemainingMs: core.setRemainingMs,
      setBonusState: core.setBonusState,
    }),
    [
      core.setAiThinking,
      core.setBonusState,
      core.setIsBonusTurn,
      core.setLastAiMove,
      core.setRemainingMs,
      core.setState,
      core.setStatus,
    ],
  );
  useConfigSync(configKey, init, setters);

  return core;
}

export function useSessionRefs(
  state: GameState,
  status: SessionStatus,
  bonusState: BonusSessionState,
  initialNow: number,
) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const statusRef = useRef(status);
  statusRef.current = status;
  const bonusStateRef = useRef(bonusState);
  bonusStateRef.current = bonusState;
  const timerRefs: TimerRefs = useMemo(
    () => ({ aiTimerRef: { current: null }, chronoTimerRef: { current: null } }),
    [],
  );
  const lastExtraTurnRef = useRef(false);
  const turnStartTimeRef = useRef(initialNow);
  return { stateRef, statusRef, bonusStateRef, timerRefs, lastExtraTurnRef, turnStartTimeRef };
}
