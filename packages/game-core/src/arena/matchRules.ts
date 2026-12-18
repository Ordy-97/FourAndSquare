import { parseLevelConfig, type LevelConfig } from '../config/index.js';
import type { PlayerId } from '../grid/index.js';
import { skipTurn, type GameState } from '../turn/index.js';
import { ARENA_MAX_CONSECUTIVE_TIMEOUTS, type ArenaRoomConfig } from './config.js';

export interface ArenaTimeoutResult {
  readonly state: GameState;
  readonly consecutiveTimeouts: Readonly<Record<PlayerId, number>>;
  readonly timedOutPlayer: PlayerId;
  readonly forfeitedBy: PlayerId | null;
  readonly winner: PlayerId | null;
}

export function buildArenaLevelConfig(roomConfig: ArenaRoomConfig): LevelConfig {
  const hasTarget = roomConfig.targetScore > 0;
  return parseLevelConfig({
    nbCol: roomConfig.gridCols ?? roomConfig.gridSize,
    nbRow: roomConfig.gridRows ?? roomConfig.gridSize,
    squareSizes: roomConfig.squareSizes,
    only: false,
    iaLevel: 0,
    turnTimer: roomConfig.turnSeconds,
    totalPoint: roomConfig.targetScore,
    mode: hasTarget ? 'targetScore' : 'chronoTurn',
    victoryCondition: hasTarget ? 'targetScore' : 'maxSquares',
  });
}

export function applyArenaTimeout(
  state: GameState,
  consecutiveTimeouts: Readonly<Record<PlayerId, number>>,
  elapsedMs?: number,
): ArenaTimeoutResult {
  const timedOutPlayer = state.activePlayer;
  if (state.endResult.isGameOver) {
    return {
      state,
      consecutiveTimeouts,
      timedOutPlayer,
      forfeitedBy: null,
      winner: null,
    };
  }

  const nextCount = (consecutiveTimeouts[timedOutPlayer] ?? 0) + 1;
  const nextTimeouts: Readonly<Record<PlayerId, number>> = Object.freeze({
    ...consecutiveTimeouts,
    [timedOutPlayer]: nextCount,
  });

  if (nextCount >= ARENA_MAX_CONSECUTIVE_TIMEOUTS) {
    const winner: PlayerId = timedOutPlayer === 'player1' ? 'player2' : 'player1';
    return {
      state,
      consecutiveTimeouts: nextTimeouts,
      timedOutPlayer,
      forfeitedBy: timedOutPlayer,
      winner,
    };
  }

  const nextState = skipTurn(state, elapsedMs);
  return {
    state: nextState,
    consecutiveTimeouts: nextTimeouts,
    timedOutPlayer,
    forfeitedBy: null,
    winner: null,
  };
}

export function resetPlayerTimeouts(
  consecutiveTimeouts: Readonly<Record<PlayerId, number>>,
  player: PlayerId,
): Readonly<Record<PlayerId, number>> {
  if ((consecutiveTimeouts[player] ?? 0) === 0) {
    return consecutiveTimeouts;
  }
  return Object.freeze({
    ...consecutiveTimeouts,
    [player]: 0,
  });
}
