import type { EconomyData, LevelRecord } from './schema.js';

export interface EconomyState {
  readonly xp: number;
  readonly coins: number;
  readonly lives: number;
  readonly totalStars: number;
  readonly lastLifeLostTimestamp: number | null;
  readonly completedLevels: Record<string, LevelRecord>;
  readonly winStreak: number;
  readonly arenaUnlockSeen: boolean;
  readonly isArenaUnlocked: boolean;
  readonly requiredArenaXp: number;
  readonly isLoaded: boolean;
  readonly displayOverrides?: { readonly coins?: number; readonly stars?: number } | null;
  setDisplayOverrides(overrides: { readonly coins?: number; readonly stars?: number } | null): void;
  load(): Promise<void>;
  syncLives(nowMs?: number): void;
  recordVictory(levelNumber: number, starsEarned: number, nowMs?: number): Promise<void>;
  recordDefeat(gameMode: string, nowMs?: number): Promise<void>;
  markArenaUnlockSeen(): Promise<void>;
  setXp(xp: number): Promise<void>;
  toggleDevXp(): Promise<void>;
  applyEconomyData(data: EconomyData): Promise<void>;
  reset(): Promise<void>;
}

export interface LivesDisplayInfo {
  readonly lives: number;
  readonly maxLives: number;
  readonly formattedCountdown: string | null;
  readonly remainingCooldownMs: number | null;
}

export type { EconomyData, LevelRecord };
