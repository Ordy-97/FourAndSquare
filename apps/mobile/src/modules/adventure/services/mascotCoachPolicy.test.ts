import { describe, expect, it } from 'vitest';
import {
  MASCOT_COOLDOWN_MS,
  MASCOT_GOOD_STREAK_SILENCE,
  MASCOT_IDLE_TRIGGER_MS,
} from '../config/mascotConfig.js';
import {
  canShowMascotTrigger,
  resolveMascotBubbleSpec,
  type MascotPolicyState,
} from './mascotCoachPolicy.js';

const BASE: MascotPolicyState = {
  enabled: true,
  isTutorialActive: false,
  nowMs: 30_000,
  lastShownAtMs: null,
  goodMoveStreak: 0,
  hasActiveBubble: false,
};

describe('mascotCoachPolicy triggers and caps', () => {
  it('uses 8s idle threshold and 20s cooldown outside tutorial', () => {
    expect(MASCOT_IDLE_TRIGGER_MS).toBe(8000);
    expect(MASCOT_COOLDOWN_MS).toBe(20000);

    expect(canShowMascotTrigger('idle_8s', BASE)).toBe(true);
    expect(
      canShowMascotTrigger('missed_square', {
        ...BASE,
        nowMs: 45_000,
        lastShownAtMs: 30_000,
      }),
    ).toBe(false);
    expect(
      canShowMascotTrigger('missed_square', {
        ...BASE,
        nowMs: 50_000,
        lastShownAtMs: 30_000,
      }),
    ).toBe(true);
  });

  it('enforces single bubble at a time, settings disable, and good-move silence', () => {
    expect(canShowMascotTrigger('idle_8s', { ...BASE, enabled: false })).toBe(false);
    expect(canShowMascotTrigger('missed_square', { ...BASE, hasActiveBubble: true })).toBe(false);
    expect(
      canShowMascotTrigger('idle_8s', {
        ...BASE,
        goodMoveStreak: MASCOT_GOOD_STREAK_SILENCE,
      }),
    ).toBe(false);
    expect(
      canShowMascotTrigger('missed_nested', {
        ...BASE,
        goodMoveStreak: MASCOT_GOOD_STREAK_SILENCE,
      }),
    ).toBe(true);
  });

  it('maps each trigger to a concise tutorial key and expression', () => {
    expect(resolveMascotBubbleSpec('missed_square').expression).toBe('surprised');
    expect(resolveMascotBubbleSpec('first_bonus').expression).toBe('happy');
    expect(resolveMascotBubbleSpec('idle_8s').expression).toBe('encouraging');
  });
});
