import type { BonusId, LevelConfig, LevelConfigInput } from '../config/index.js';
import type { BonusSessionState, BonusSlotState } from './types.js';

function isBonusAllowedByPolicy(config: LevelConfig | LevelConfigInput, id: BonusId): boolean {
  if (config.bonusPolicy?.pure) return false;
  const allowed = config.bonusPolicy?.allowed;
  if (allowed === 'none') return false;
  if (Array.isArray(allowed)) return allowed.includes(id);
  return true;
}

function resolveSlot(
  config: LevelConfig | LevelConfigInput,
  id: BonusId | null | undefined,
): BonusSlotState | null {
  if (!id) return null;
  if (!isBonusAllowedByPolicy(config, id)) return null;
  return Object.freeze({ id, used: false });
}

export function initBonusSession(
  config: LevelConfig | LevelConfigInput,
  equipped?: readonly (BonusId | null)[],
): BonusSessionState {
  const slot0 = resolveSlot(config, equipped?.[0]);
  const slot1 = resolveSlot(config, equipped?.[1]);

  return Object.freeze({
    slots: Object.freeze([slot0, slot1] as [BonusSlotState | null, BonusSlotState | null]),
    bonusUsed: Object.freeze([]),
    replayActive: false,
    turnTimerDisabled: false,
    addedTimeSeconds: 0,
    history: Object.freeze([]),
  });
}
