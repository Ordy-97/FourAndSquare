import type { BonusId } from '../config/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import { setCell } from '../grid/index.js';
import { getHint } from '../hint/index.js';
import type { GameState } from '../turn/index.js';
import type { BonusCommandResult, BonusExecuteOptions, BonusSessionState } from './types.js';
import { validateBonusPreconditions } from './validateBonusUse.js';

function markSlotUsed(bonusState: BonusSessionState, bonusId: BonusId): BonusSessionState {
  const slotIdx = bonusState.slots.findIndex((s) => s?.id === bonusId && !s.used);
  const updatedSlots = [...bonusState.slots] as [
    (typeof bonusState.slots)[0],
    (typeof bonusState.slots)[1],
  ];
  const targetSlot = updatedSlots[slotIdx];
  if (targetSlot) {
    updatedSlots[slotIdx] = Object.freeze({ id: targetSlot.id, used: true });
  }
  return Object.freeze({
    ...bonusState,
    slots: Object.freeze(updatedSlots),
    bonusUsed: Object.freeze([...bonusState.bonusUsed, bonusId]),
  });
}

function executeUndo(
  gameState: GameState,
  bonusState: BonusSessionState,
): { gameState: GameState; bonusState: BonusSessionState } {
  const history = [...bonusState.history];
  let targetState: GameState | undefined;

  while (history.length > 0) {
    const popped = history.pop();
    if (!popped) break;
    targetState = popped;
    if (popped.activePlayer === 'player1') {
      break;
    }
  }

  if (!targetState) {
    return { gameState, bonusState };
  }

  const restoredGameState: GameState = Object.freeze({
    ...targetState,
    elapsedMs: gameState.elapsedMs,
  });

  const markedState = markSlotUsed(bonusState, 'undo');
  const updatedBonusState: BonusSessionState = Object.freeze({
    ...markedState,
    history: Object.freeze(history),
  });

  return { gameState: restoredGameState, bonusState: updatedBonusState };
}

function executeLock(
  gameState: GameState,
  bonusState: BonusSessionState,
  opts?: BonusExecuteOptions,
): { gameState: GameState; bonusState: BonusSessionState } {
  const target = opts?.targetPoint;
  if (!target) return { gameState, bonusState };

  const newGrid = setCell(gameState.grid, target, 'inactive');
  const newConfig = {
    ...gameState.config,
    inactiveDots: [...(gameState.config.inactiveDots ?? []), target],
  };
  const endResult = evaluateGameOver({
    grid: newGrid,
    scores: gameState.scores,
    movesCount: gameState.movesCount,
    completedSquares: gameState.completedSquares,
    config: newConfig,
    elapsedMs: gameState.elapsedMs,
  });
  const newGameState: GameState = Object.freeze({
    ...gameState,
    grid: newGrid,
    config: newConfig,
    endResult,
  });
  return { gameState: newGameState, bonusState: markSlotUsed(bonusState, 'lock') };
}

function executeStatelessBonus(
  gameState: GameState,
  bonusState: BonusSessionState,
  bonusId: BonusId,
): BonusCommandResult | null {
  if (bonusId === 'hint') {
    return Object.freeze({
      success: true,
      bonusId,
      hintMove: getHint(gameState, 'player1', 'best')?.point ?? null,
      gameState,
      bonusState: markSlotUsed(bonusState, 'hint'),
    });
  }
  if (bonusId === 'hourglass') {
    const marked = markSlotUsed(bonusState, 'hourglass');
    return Object.freeze({
      success: true,
      bonusId,
      gameState,
      bonusState: Object.freeze({
        ...marked,
        addedTimeSeconds: marked.addedTimeSeconds + 10,
        turnTimerDisabled: gameState.config.turnTimer ? true : marked.turnTimerDisabled,
      }),
    });
  }
  if (bonusId === 'replay') {
    const marked = markSlotUsed(bonusState, 'replay');
    return Object.freeze({
      success: true,
      bonusId,
      gameState,
      bonusState: Object.freeze({ ...marked, replayActive: true }),
    });
  }
  return null;
}

export function executeBonus(
  gameState: GameState,
  bonusState: BonusSessionState,
  bonusId: BonusId,
  opts?: BonusExecuteOptions,
): BonusCommandResult {
  const rejection = validateBonusPreconditions(gameState, bonusState, bonusId, opts?.targetPoint);
  if (rejection) {
    return Object.freeze({ success: false, bonusId, reason: rejection, gameState, bonusState });
  }

  const statelessRes = executeStatelessBonus(gameState, bonusState, bonusId);
  if (statelessRes) return statelessRes;

  if (bonusId === 'undo') {
    const res = executeUndo(gameState, bonusState);
    return Object.freeze({
      success: true,
      bonusId,
      gameState: res.gameState,
      bonusState: res.bonusState,
    });
  }

  const lockRes = executeLock(gameState, bonusState, opts);
  return Object.freeze({
    success: true,
    bonusId,
    gameState: lockRes.gameState,
    bonusState: lockRes.bonusState,
  });
}
