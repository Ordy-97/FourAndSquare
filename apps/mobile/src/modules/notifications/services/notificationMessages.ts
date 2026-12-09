import type { PushScenario } from '../model/index.js';
import { EN_PUSH_CATALOG } from './notificationMessagesEn.js';
import { FR_PUSH_CATALOG, type NotificationTemplate } from './notificationMessagesFr.js';

export type ConcretePushScenario = Exclude<PushScenario, 'auto'>;

export interface NotificationMessageContext {
  readonly locale: 'fr' | 'en';
  readonly currentLevel: number;
  readonly winStreak: number;
  readonly lives: number;
  readonly isArenaUnlocked: boolean;
  readonly daysInactive: number;
  readonly lastMessageKey?: string | null;
}

export interface NotificationPreviewPayload {
  readonly title: string;
  readonly body: string;
  readonly url: string;
  readonly messageKey: string;
  readonly scenario: ConcretePushScenario;
}

const SCENARIO_RULES: readonly {
  readonly scenario: ConcretePushScenario;
  readonly match: (ctx: NotificationMessageContext) => boolean;
}[] = [
  { scenario: 'comeback_7d', match: (c) => c.daysInactive >= 7 },
  { scenario: 'comeback_3d', match: (c) => c.daysInactive >= 3 },
  { scenario: 'streak_at_risk', match: (c) => c.winStreak >= 2 },
  { scenario: 'lives_full', match: (c) => c.lives >= 5 && c.daysInactive >= 1 },
  {
    scenario: 'arena_unlocked',
    match: (c) => c.isArenaUnlocked && c.currentLevel >= 22 && c.daysInactive >= 1,
  },
  {
    scenario: 'daily_challenge',
    match: (c) => c.currentLevel >= 4 && c.daysInactive >= 2,
  },
  { scenario: 'level_progress', match: (c) => c.currentLevel > 1 },
];

function interpolateText(text: string, ctx: NotificationMessageContext): string {
  const vars: Record<string, number> = {
    streak: Math.max(2, ctx.winStreak),
    streakNext: Math.max(2, ctx.winStreak) + 1,
    lives: Math.max(1, ctx.lives),
    level: Math.max(1, ctx.currentLevel),
    days: Math.max(2, Math.floor(ctx.daysInactive)),
  };
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export function resolvePushScenario(
  ctx: NotificationMessageContext,
  requested: PushScenario = 'auto',
): ConcretePushScenario {
  if (requested !== 'auto') return requested;
  return SCENARIO_RULES.find((r) => r.match(ctx))?.scenario ?? 'daily_general';
}

export function pickClientPushMessage(
  ctx: NotificationMessageContext,
  opts: { readonly scenario?: PushScenario; readonly random?: number } = {},
): NotificationPreviewPayload {
  const scenario = resolvePushScenario(ctx, opts.scenario ?? 'auto');
  const pool = (ctx.locale === 'en' ? EN_PUSH_CATALOG : FR_PUSH_CATALOG)[scenario];
  const filtered = pool.filter((item) => item.key !== ctx.lastMessageKey);
  const candidates = filtered.length > 0 ? filtered : pool;
  const idx = Math.floor((opts.random ?? Math.random()) * candidates.length) % candidates.length;
  const fallback: NotificationTemplate = {
    key: 'fallback',
    title: 'FourAndSquare',
    body: '',
    url: '/#/',
  };
  const picked = candidates[idx] ?? pool[0] ?? fallback;
  return {
    title: interpolateText(picked.title, ctx),
    body: interpolateText(picked.body, ctx),
    url: picked.url,
    messageKey: picked.key,
    scenario,
  };
}
