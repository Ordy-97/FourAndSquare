import {
  LIFE_REGEN_MINUTES_DEFAULT,
  LIFE_REGEN_MINUTES_WITH_ADS,
  MAX_LIVES,
} from '../config/index.js';

const MS_PER_MINUTE = 60 * 1000;

export interface LifeRegenIntervalOptions {
  readonly adsEnabled: boolean;
}

export interface RegenerationResult {
  readonly lives: number;
  readonly lastLostTimestamp: number | null;
  readonly remainingCooldownMs: number | null;
  readonly remainingFullRechargeMs: number | null;
}

export interface DefeatLifeLossResult {
  readonly lives: number;
  readonly lastLostTimestamp: number | null;
}

export function getLifeRegenIntervalMs({ adsEnabled }: LifeRegenIntervalOptions): number {
  const minutes = adsEnabled ? LIFE_REGEN_MINUTES_WITH_ADS : LIFE_REGEN_MINUTES_DEFAULT;
  return minutes * MS_PER_MINUTE;
}

function buildRegenState(
  lives: number,
  lastLostTimestamp: number,
  remainingCooldownMs: number,
  intervalMs: number,
): RegenerationResult {
  const livesStillMissing = Math.max(0, MAX_LIVES - lives - 1);
  return {
    lives,
    lastLostTimestamp,
    remainingCooldownMs,
    remainingFullRechargeMs: remainingCooldownMs + livesStillMissing * intervalMs,
  };
}

export function calculateRegeneratedLives(
  currentLives: number,
  lastLostTimestamp: number | null,
  nowMs: number,
  intervalMs: number,
): RegenerationResult {
  if (currentLives >= MAX_LIVES) {
    return {
      lives: MAX_LIVES,
      lastLostTimestamp: null,
      remainingCooldownMs: null,
      remainingFullRechargeMs: null,
    };
  }

  const safeIntervalMs = Math.max(1, intervalMs);
  const effectiveTimestamp = lastLostTimestamp ?? nowMs;
  const elapsedMs = Math.max(0, nowMs - effectiveTimestamp);
  const livesGained = Math.floor(elapsedMs / safeIntervalMs);

  if (livesGained > 0) {
    const nextLives = Math.min(MAX_LIVES, currentLives + livesGained);
    if (nextLives >= MAX_LIVES) {
      return {
        lives: MAX_LIVES,
        lastLostTimestamp: null,
        remainingCooldownMs: null,
        remainingFullRechargeMs: null,
      };
    }
    const nextTimestamp = effectiveTimestamp + livesGained * safeIntervalMs;
    const remainingMs = safeIntervalMs - (elapsedMs % safeIntervalMs);
    return buildRegenState(nextLives, nextTimestamp, remainingMs, safeIntervalMs);
  }

  const remainingMs = safeIntervalMs - elapsedMs;
  return buildRegenState(currentLives, effectiveTimestamp, remainingMs, safeIntervalMs);
}

export function applyDefeatLifeLoss(
  currentLives: number,
  gameMode: string,
  nowMs: number,
  currentLostTimestamp: number | null,
): DefeatLifeLossResult {
  if (gameMode.toLowerCase() !== 'adventure') {
    return { lives: currentLives, lastLostTimestamp: currentLostTimestamp };
  }

  const nextLives = Math.max(0, currentLives - 1);
  const nextTimestamp = currentLostTimestamp ?? nowMs;
  return { lives: nextLives, lastLostTimestamp: nextTimestamp };
}

export function formatCooldown(remainingCooldownMs: number | null): string | null {
  if (remainingCooldownMs === null || remainingCooldownMs <= 0) return null;

  const totalSeconds = Math.floor(remainingCooldownMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function formatFullRecharge(remainingFullRechargeMs: number | null): string | null {
  if (remainingFullRechargeMs === null || remainingFullRechargeMs <= 0) return null;

  const totalMinutes = Math.floor(remainingFullRechargeMs / MS_PER_MINUTE);
  if (totalMinutes < 60) return formatCooldown(remainingFullRechargeMs);

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}
