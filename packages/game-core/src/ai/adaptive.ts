import { AI_PROFILE_KEYS, type AiProfile, type AiProfileKey } from './types.js';
import { AI_PROFILES } from './profiles.js';

export interface AdaptiveTuning {
  readonly attackDelta: number;
  readonly defenseDelta: number;
  readonly hintAfterMs: number | null;
}

interface RawScale {
  readonly defense: number;
  readonly attack: number;
  readonly hintMs: number | null;
}

function getRawScale(streak: number, adaptiveStart: number): RawScale {
  if (streak < adaptiveStart) {
    return { defense: 0, attack: 0, hintMs: null };
  }
  const tier = streak - adaptiveStart + 1;
  if (tier === 1) return { defense: -0.05, attack: -0.03, hintMs: null };
  if (tier === 2) return { defense: -0.1, attack: -0.05, hintMs: null };
  if (tier === 3) return { defense: -0.15, attack: -0.08, hintMs: 6000 };
  return { defense: -0.2, attack: -0.1, hintMs: 6000 };
}

function getFloorRates(profile: AiProfile): { minAttack: number; minDefense: number } {
  const index = AI_PROFILE_KEYS.indexOf(profile.id);
  if (index <= 0) {
    return { minAttack: 0, minDefense: 0 };
  }
  const lowerKey = AI_PROFILE_KEYS[index - 1] as AiProfileKey;
  const lowerProfile = AI_PROFILES[lowerKey];
  return {
    minAttack: lowerProfile.attackRate,
    minDefense: lowerProfile.defenseRate,
  };
}

export function computeAdaptiveTuning(
  profile: AiProfile,
  failStreak: number,
  adaptiveStart = 2,
): AdaptiveTuning {
  const safeStreak = Math.max(0, Math.floor(failStreak));
  const safeStart = Math.max(1, Math.floor(adaptiveStart));
  const raw = getRawScale(safeStreak, safeStart);
  const { minAttack, minDefense } = getFloorRates(profile);

  const targetAttack = Math.max(minAttack, profile.attackRate + raw.attack);
  const attackDelta = Number((targetAttack - profile.attackRate).toFixed(4));

  const targetDefense = Math.max(minDefense, profile.defenseRate + raw.defense);
  const defenseDelta = Number((targetDefense - profile.defenseRate).toFixed(4));

  return Object.freeze({
    attackDelta,
    defenseDelta,
    hintAfterMs: raw.hintMs,
  });
}
