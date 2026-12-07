import { evaluateGameOver } from '../endgame/index.js';
import type { Point } from '../grid/index.js';
import { setCell } from '../grid/index.js';
import type { GameState } from '../turn/index.js';
import type { BonusSessionState } from './types.js';

function restoreLockSlot(bonusState: BonusSessionState): BonusSessionState {
  const slots = [...bonusState.slots] as [
    (typeof bonusState.slots)[0],
    (typeof bonusState.slots)[1],
  ];
  for (let i = slots.length - 1; i >= 0; i -= 1) {
    const slot = slots[i];
    if (slot?.id === 'lock' && slot.used) {
      slots[i] = Object.freeze({ id: 'lock', used: false });
      break;
    }
  }
  const usedIdx = bonusState.bonusUsed.lastIndexOf('lock');
  const nextUsed =
    usedIdx >= 0
      ? [...bonusState.bonusUsed.slice(0, usedIdx), ...bonusState.bonusUsed.slice(usedIdx + 1)]
      : [...bonusState.bonusUsed];
  return Object.freeze({
    ...bonusState,
    slots: Object.freeze(slots),
    bonusUsed: Object.freeze(nextUsed),
  });
}

function removeLastInactiveDot(dots: readonly Point[] | undefined, target: Point): Point[] {
  const list = dots ? [...dots] : [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const pt = list[i];
    if (pt && pt.row === target.row && pt.col === target.col) {
      list.splice(i, 1);
      break;
    }
  }
  return list;
}

export function revertLockBonus(
  gameState: GameState,
  bonusState: BonusSessionState,
  lockedPoint: Point,
): { readonly gameState: GameState; readonly bonusState: BonusSessionState } {
  const newGrid = setCell(gameState.grid, lockedPoint, 'empty');
  const newConfig = {
    ...gameState.config,
    inactiveDots: removeLastInactiveDot(gameState.config.inactiveDots, lockedPoint),
  };
  const endResult = evaluateGameOver({
    grid: newGrid,
    scores: gameState.scores,
    movesCount: gameState.movesCount,
    completedSquares: gameState.completedSquares,
    config: newConfig,
    elapsedMs: gameState.elapsedMs,
  });
  return {
    gameState: Object.freeze({ ...gameState, grid: newGrid, config: newConfig, endResult }),
    bonusState: restoreLockSlot(bonusState),
  };
}
