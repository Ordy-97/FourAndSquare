import { calculateTotalStars, type EconomyData } from '../../economy/index.js';
import { SAVE_TRANSFER_CONFIG } from '../config/saveTransferConfig.js';
import type { SaveSummary, SaveTransferFailureReason } from './types.js';

export function normalizeTransferCode(raw: string): string {
  return raw.replace(/[\s-]+/g, '').toUpperCase();
}

export function isValidTransferCode(code: string): boolean {
  const normalized = normalizeTransferCode(code);
  if (normalized.length !== SAVE_TRANSFER_CONFIG.codeLength) return false;
  for (let i = 0; i < normalized.length; i += 1) {
    if (!SAVE_TRANSFER_CONFIG.alphabet.includes(normalized.charAt(i))) return false;
  }
  return true;
}

function hasAnyInventoryOrClaims(economy: EconomyData): boolean {
  const inv = economy.bonusInventory;
  const hasBonus =
    inv.hint > 0 || inv.undo > 0 || inv.hourglass > 0 || inv.lock > 0 || inv.replay > 0;
  return (
    hasBonus ||
    economy.giftedLevelsCredited.length > 0 ||
    economy.claimedAttemptIds.length > 0 ||
    economy.claimedChests.length > 0 ||
    economy.shopUnlocked
  );
}

export function isFreshLocalSave(economy: EconomyData, boughtChapters: readonly string[]): boolean {
  if (Object.keys(economy.completedLevels).length > 0) return false;
  if (economy.xp > 0 || economy.coins > 0) return false;
  if (boughtChapters.length > 0) return false;
  return !hasAnyInventoryOrClaims(economy);
}

export function extractSaveSummary(economy: EconomyData): SaveSummary {
  const completedNumbers = Object.keys(economy.completedLevels)
    .map((key) => Number(key))
    .filter((num) => Number.isFinite(num) && num > 0);
  const highestCompleted = completedNumbers.length > 0 ? Math.max(...completedNumbers) : 0;
  return {
    levelReached: Math.max(1, highestCompleted + (highestCompleted > 0 ? 1 : 0)),
    totalStars: calculateTotalStars(economy.completedLevels),
    coins: economy.coins,
  };
}

export function resolveGenerateErrorKey(
  reason: SaveTransferFailureReason,
  isOnline: boolean,
): string {
  if (reason === 'rate_limited') return 'saveTransfer.settings.generateRateLimited';
  if (reason === 'payload_too_large') return 'saveTransfer.settings.generateTooLarge';
  return isOnline
    ? 'saveTransfer.settings.generateUnavailable'
    : 'saveTransfer.settings.generateError';
}
