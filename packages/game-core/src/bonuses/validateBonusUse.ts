import type { BonusId, LevelConfig } from '../config/index.js';
import type { GameState } from '../turn/index.js';
import type { Point } from '../grid/index.js';
import { isCellFree, isPointInBounds, pointsEqual } from '../grid/index.js';
import type { BonusRejectionReason, BonusSessionState } from './types.js';

function isAllowedByConfig(config: LevelConfig, bonusId: BonusId): boolean {
  if (config.bonusPolicy?.pure) return false;
  const allowed = config.bonusPolicy?.allowed;
  if (allowed === 'none') return false;
  if (Array.isArray(allowed)) return allowed.includes(bonusId);
  return true;
}

function isModifierDot(mod: NonNullable<LevelConfig['modifiers']>[number], target: Point): boolean {
  if (mod.type === 'ice' || !('dots' in mod) || !Array.isArray(mod.dots)) return false;
  return mod.dots.some((p) => pointsEqual(p, target));
}

function isSpecialDot(config: LevelConfig, target: Point): boolean {
  if (config.pointToHit && pointsEqual(target, config.pointToHit)) return true;
  if (config.inactiveDots?.some((p) => pointsEqual(p, target))) return true;
  return (config.modifiers ?? []).some((m) => isModifierDot(m, target));
}

export function isLockTargetValid(
  config: LevelConfig,
  grid: GameState['grid'],
  target?: Point,
): boolean {
  if (!target || !isPointInBounds(target, config.nbRow, config.nbCol)) return false;
  if (!isCellFree(grid, target)) return false;
  return !isSpecialDot(config, target);
}

function validateSlotAvailability(
  bonusState: BonusSessionState,
  bonusId: BonusId,
): BonusRejectionReason | null {
  const slotIndex = bonusState.slots.findIndex((s) => s?.id === bonusId);
  if (slotIndex === -1) return 'slot_not_found';
  if (bonusState.slots[slotIndex]?.used) return 'slot_already_used';
  return null;
}

function validateSpecificBonus(
  gameState: GameState,
  bonusState: BonusSessionState,
  bonusId: BonusId,
  targetPoint?: Point,
): BonusRejectionReason | null {
  if (bonusId === 'undo' && bonusState.history.length === 0) return 'no_moves_to_undo';
  if (bonusId === 'replay' && bonusState.replayActive) return 'already_active';
  if (bonusId === 'lock' && !isLockTargetValid(gameState.config, gameState.grid, targetPoint)) {
    return 'invalid_target';
  }
  return null;
}

export function validateBonusPreconditions(
  gameState: GameState,
  bonusState: BonusSessionState,
  bonusId: BonusId,
  targetPoint?: Point,
): BonusRejectionReason | null {
  if (gameState.endResult.isGameOver) return 'game_over';
  if (gameState.activePlayer !== 'player1') return 'not_player_turn';
  if (!isAllowedByConfig(gameState.config, bonusId)) return 'not_allowed';

  const slotError = validateSlotAvailability(bonusState, bonusId);
  if (slotError) return slotError;

  return validateSpecificBonus(gameState, bonusState, bonusId, targetPoint);
}
