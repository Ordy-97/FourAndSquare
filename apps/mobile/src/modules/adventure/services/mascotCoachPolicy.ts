import type { MascotExpression } from '../components/MascotAvatar.js';
import { MASCOT_COOLDOWN_MS, MASCOT_GOOD_STREAK_SILENCE } from '../config/mascotConfig.js';

export type MascotTriggerKind =
  'idle_8s' | 'missed_square' | 'missed_nested' | 'combo_available' | 'first_bonus' | 'new_rule';

export interface MascotPolicyState {
  readonly enabled: boolean;
  readonly isTutorialActive: boolean;
  readonly nowMs: number;
  readonly lastShownAtMs: number | null;
  readonly goodMoveStreak: number;
  readonly hasActiveBubble: boolean;
}

export interface MascotBubbleSpec {
  readonly bubbleKey: string;
  readonly expression: MascotExpression;
}

const TRIGGER_SPECS: Readonly<Record<MascotTriggerKind, MascotBubbleSpec>> = {
  idle_8s: { bubbleKey: 'adventure.tutorial.mascotIdle', expression: 'thinking' },
  missed_square: { bubbleKey: 'adventure.tutorial.mascotMissedSquare', expression: 'surprised' },
  missed_nested: { bubbleKey: 'adventure.tutorial.mascotNestedReady', expression: 'surprised' },
  combo_available: { bubbleKey: 'adventure.tutorial.mascotComboReady', expression: 'encouraging' },
  first_bonus: { bubbleKey: 'adventure.tutorial.mascotFirstBonus', expression: 'happy' },
  new_rule: { bubbleKey: 'adventure.newRule.badge', expression: 'neutral' },
};

export function resolveMascotBubbleSpec(kind: MascotTriggerKind): MascotBubbleSpec {
  return TRIGGER_SPECS[kind];
}

function isTutorialAllowed(kind: MascotTriggerKind, isTutorialActive: boolean): boolean {
  return !isTutorialActive || kind === 'first_bonus' || kind === 'new_rule';
}

function isStreakSilenced(kind: MascotTriggerKind, streak: number): boolean {
  return streak >= MASCOT_GOOD_STREAK_SILENCE && (kind === 'idle_8s' || kind === 'combo_available');
}

function isCooldownReady(kind: MascotTriggerKind, policy: MascotPolicyState): boolean {
  if (policy.isTutorialActive || kind === 'new_rule' || policy.lastShownAtMs === null) return true;
  return policy.nowMs - policy.lastShownAtMs >= MASCOT_COOLDOWN_MS;
}

export function canShowMascotTrigger(kind: MascotTriggerKind, policy: MascotPolicyState): boolean {
  if (!policy.enabled || policy.hasActiveBubble) return false;
  if (!isTutorialAllowed(kind, policy.isTutorialActive)) return false;
  if (isStreakSilenced(kind, policy.goodMoveStreak)) return false;
  return isCooldownReady(kind, policy);
}

export interface MascotTriggerCheckContext {
  readonly enabled: boolean;
  readonly isTutorialActive: boolean;
  readonly lastShownAtMs: number | null;
  readonly goodMoveStreak: number;
  readonly hasActiveBubble: boolean;
}

export function buildMascotTriggerHint(
  kind: MascotTriggerKind,
  ctx: MascotTriggerCheckContext,
  nowMs: number,
): (MascotBubbleSpec & { readonly kind: MascotTriggerKind }) | null {
  const ok = canShowMascotTrigger(kind, { ...ctx, nowMs });
  if (!ok) return null;
  return { ...resolveMascotBubbleSpec(kind), kind };
}
