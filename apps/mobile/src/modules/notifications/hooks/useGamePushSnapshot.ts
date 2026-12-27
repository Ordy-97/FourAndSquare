import { useMemo } from 'react';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { useEconomy, useLives } from '../../economy/index.js';
import type { PushGameSnapshot } from '../model/index.js';

function computeCurrentLevel(completedLevels: Readonly<Record<string, unknown>>): number {
  let maxCompleted = 0;
  for (const key of Object.keys(completedLevels)) {
    const num = Number(key);
    if (Number.isInteger(num) && num > maxCompleted) maxCompleted = num;
  }
  return Math.min(72, maxCompleted + 1);
}

export function readFirstLaunchDone(): boolean {
  if (isNativePlatform()) return true;
  if (typeof window === 'undefined') return false;
  try {
    const raw =
      window.localStorage.getItem('fas_tutorial_v1') ??
      window.localStorage.getItem('CapacitorStorage.fas_tutorial_v1');
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { readonly data?: { readonly firstLaunchDone?: boolean } };
    return Boolean(parsed?.data?.firstLaunchDone);
  } catch {
    return false;
  }
}

export function buildPushSnapshotFromState(eco: {
  readonly completedLevels: Readonly<Record<string, unknown>>;
  readonly winStreak: number;
  readonly lives: number;
  readonly isArenaUnlocked: boolean;
}): PushGameSnapshot {
  return {
    currentLevel: computeCurrentLevel(eco.completedLevels),
    winStreak: eco.winStreak,
    lives: eco.lives,
    isArenaUnlocked: eco.isArenaUnlocked,
    completedLevelsCount: Object.keys(eco.completedLevels).length,
  };
}

export function useGamePushSnapshot(): PushGameSnapshot {
  const { completedLevels, winStreak, isArenaUnlocked } = useEconomy();
  const { lives } = useLives();
  return useMemo(
    () => buildPushSnapshotFromState({ completedLevels, winStreak, lives, isArenaUnlocked }),
    [completedLevels, isArenaUnlocked, lives, winStreak],
  );
}
