/**
 * @deprecated Superseded by statsStorage.ts and ADR 0006 (adaptive difficulty).
 * Maintained as compatibility layer.
 */
import type { StoragePort } from '../../../shared/storage/index.js';
import type { BonusId } from '@fourandsquare/game-core';
import { pityBonusOffer, type PityLevelContext } from '../../economy/index.js';
import {
  getLevelStats,
  loadAdventureStats,
  recordLevelResult,
  setAdventureStatsStoragePort,
} from './statsStorage.js';

export const PITY_FAILURES_THRESHOLD = 3;
export const PITY_DEFENSE_MALUS = 0.15;
export const PITY_STORAGE_KEY = 'fourandsquare_pity_timer_v1';
export const PITY_SCHEMA_VERSION = 1;

export function setPityStoragePort(port: StoragePort): void {
  setAdventureStatsStoragePort(port);
}

export async function loadPityData(): Promise<{ consecutiveFailures: Record<string, number> }> {
  const stats = await loadAdventureStats();
  const consecutiveFailures: Record<string, number> = {};
  for (const [lvlId, data] of Object.entries(stats.levels)) {
    consecutiveFailures[lvlId] = data.consecutiveFailures;
  }
  return { consecutiveFailures };
}

export function getConsecutiveFailures(levelId: string): number {
  return getLevelStats(levelId).consecutiveFailures;
}

export function shouldApplyDefenseMalus(levelId: string): boolean {
  return getConsecutiveFailures(levelId) >= PITY_FAILURES_THRESHOLD;
}

export function getPityDefenseMalus(levelId: string, hasAi: boolean): number {
  if (!hasAi) return 0;
  return shouldApplyDefenseMalus(levelId) ? PITY_DEFENSE_MALUS : 0;
}

export async function recordLevelFailure(levelId: string): Promise<number> {
  const updated = await recordLevelResult(levelId, {
    isVictory: false,
    movesCount: 0,
    durationMs: 0,
  });
  return updated.consecutiveFailures;
}

export async function recordLevelVictory(levelId: string): Promise<void> {
  await recordLevelResult(levelId, {
    isVictory: true,
    movesCount: 0,
    durationMs: 0,
  });
}

export function getLevelPityBonusOffer(
  levelId: string,
  levelType: string | PityLevelContext,
): BonusId | null {
  const failures = getConsecutiveFailures(levelId);
  return pityBonusOffer(levelType, failures);
}
