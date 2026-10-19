import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameState, LevelConfig, LevelConfigInput, Point } from '@fourandsquare/game-core';
import { createGame } from '@fourandsquare/game-core';
import type { TimerRefs } from './sessionTimers.js';
import type { SessionStatus } from './types.js';

export function useSessionState(config: LevelConfig | LevelConfigInput, turnDurationMs: number) {
  const [state, setState] = useState(() => createGame(config));
  const isChrono = state.config.mode === 'chronoTurn';
  const [status, setStatus] = useState<SessionStatus>('playing');
  const [aiThinking, setAiThinking] = useState(false);
  const [isBonusTurn, setIsBonusTurn] = useState(false);
  const [lastAiMove, setLastAiMove] = useState<Point | null>(null);
  const [remainingMs, setRemainingMs] = useState<number | null>(() =>
    isChrono ? turnDurationMs : null,
  );

  const configKey = `${config.nbRow}x${config.nbCol}:${config.mode}`;
  const prevKeyRef = useRef(configKey);

  useEffect(() => {
    if (prevKeyRef.current !== configKey) {
      prevKeyRef.current = configKey;
      const nextGame = createGame(config);
      setState(nextGame);
      setStatus('playing');
      setAiThinking(false);
      setIsBonusTurn(false);
      setLastAiMove(null);
      setRemainingMs(nextGame.config.mode === 'chronoTurn' ? turnDurationMs : null);
    }
  }, [config, configKey, turnDurationMs]);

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
  };
}

export function useSessionRefs(state: GameState, status: SessionStatus, initialNow: number) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const statusRef = useRef(status);
  statusRef.current = status;
  const timerRefs: TimerRefs = useMemo(
    () => ({ aiTimerRef: { current: null }, chronoTimerRef: { current: null } }),
    [],
  );
  const lastExtraTurnRef = useRef(false);
  const turnStartTimeRef = useRef(initialNow);
  return { stateRef, statusRef, timerRefs, lastExtraTurnRef, turnStartTimeRef };
}
