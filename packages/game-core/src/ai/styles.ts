import type { AiProfile } from './types.js';
import type { AiStyle } from '../config/index.js';

function clampRate(rate: number): number {
  const bounded = Math.min(1, Math.max(0, rate));
  return Math.round(bounded * 100) / 100;
}

export function applyAiStyle(profile: AiProfile, style: AiStyle = 'balanced'): AiProfile {
  if (style === 'balanced') return profile;

  let attackDelta = 0;
  let defenseDelta = 0;

  if (style === 'racer') {
    attackDelta = 0.1;
    defenseDelta = -0.1;
  } else if (style === 'blocker') {
    attackDelta = -0.1;
    defenseDelta = 0.15;
  }

  return {
    ...profile,
    attackRate: clampRate(profile.attackRate + attackDelta),
    defenseRate: clampRate(profile.defenseRate + defenseDelta),
  };
}
