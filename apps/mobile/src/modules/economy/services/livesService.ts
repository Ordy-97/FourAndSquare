import { LIFE_REGEN_INTERVAL_MS, MAX_LIVES } from '../config/index.js';

export interface RegenerationResult {
  readonly lives: number;
  readonly lastLostTimestamp: number | null;
  readonly remainingCooldownMs: number | null;
}

export interface DefeatLifeLossResult {
  readonly lives: number;
  readonly lastLostTimestamp: number | null;
}

export function calculateRegeneratedLives(
  currentLives: number,
  lastLostTimestamp: number | null,
  nowMs: number,
): RegenerationResult {
  if (currentLives >= MAX_LIVES) {
    return { lives: MAX_LIVES, lastLostTimestamp: null, remainingCooldownMs: null };
  }

  const effectiveTimestamp = lastLostTimestamp ?? nowMs;
  const elapsedMs = Math.max(0, nowMs - effectiveTimestamp);
  const livesGained = Math.floor(elapsedMs / LIFE_REGEN_INTERVAL_MS);

  if (livesGained > 0) {
    const nextLives = Math.min(MAX_LIVES, currentLives + livesGained);
    if (nextLives >= MAX_LIVES) {
      return { lives: MAX_LIVES, lastLostTimestamp: null, remainingCooldownMs: null };
    }
    const nextTimestamp = effectiveTimestamp + livesGained * LIFE_REGEN_INTERVAL_MS;
    const remainingMs = LIFE_REGEN_INTERVAL_MS - (elapsedMs % LIFE_REGEN_INTERVAL_MS);
    return { lives: nextLives, lastLostTimestamp: nextTimestamp, remainingCooldownMs: remainingMs };
  }

  const remainingMs = LIFE_REGEN_INTERVAL_MS - elapsedMs;
  return {
    lives: currentLives,
    lastLostTimestamp: effectiveTimestamp,
    remainingCooldownMs: remainingMs,
  };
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
