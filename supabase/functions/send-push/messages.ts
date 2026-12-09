import { EN_CATALOG } from './messagesEn.ts';
import { FR_CATALOG, type ConcreteScenario, type MessageTemplate } from './messagesFr.ts';
import type { PushGameContext, PushLocale, PushPayload, PushScenario } from './types.ts';

const SCENARIO_RULES: readonly {
  readonly scenario: ConcreteScenario;
  readonly match: (ctx: PushGameContext) => boolean;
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

function interpolate(text: string, ctx: PushGameContext): string {
  const vars: Record<string, number> = {
    streak: Math.max(2, ctx.winStreak),
    streakNext: Math.max(2, ctx.winStreak) + 1,
    lives: Math.max(1, ctx.lives),
    level: Math.max(1, ctx.currentLevel),
    days: Math.max(2, Math.floor(ctx.daysInactive)),
  };
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export function resolveScenario(
  ctx: PushGameContext,
  requested: PushScenario = 'auto',
): ConcreteScenario {
  if (requested !== 'auto') return requested;
  return SCENARIO_RULES.find((r) => r.match(ctx))?.scenario ?? 'daily_general';
}

export function pickContextualMessage(
  ctx: PushGameContext,
  opts: { readonly scenario?: PushScenario; readonly tag?: string; readonly random?: number } = {},
): PushPayload {
  const locale: PushLocale = ctx.locale === 'en' ? 'en' : 'fr';
  const scenario = resolveScenario(ctx, opts.scenario ?? 'auto');
  const pool = (locale === 'en' ? EN_CATALOG : FR_CATALOG)[scenario];
  const filtered = pool.filter((item) => item.key !== ctx.lastMessageKey);
  const candidates = filtered.length > 0 ? filtered : pool;
  const idx = Math.floor((opts.random ?? Math.random()) * candidates.length) % candidates.length;
  const fallback: MessageTemplate = {
    key: 'fallback',
    title: 'FourAndSquare',
    body: '',
    url: '/#/',
  };
  const picked = candidates[idx] ?? pool[0] ?? fallback;
  return {
    title: interpolate(picked.title, ctx),
    body: interpolate(picked.body, ctx),
    url: picked.url,
    tag: opts.tag ?? 'fas-daily',
    messageKey: picked.key,
    scenario,
  };
}
