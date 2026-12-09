import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EN_PUSH_CATALOG,
  FR_PUSH_CATALOG,
  pickClientPushMessage,
  resolvePushScenario,
} from './index.js';

function loadEdgeSource(fileName: string): string {
  const fromMobile = resolve(process.cwd(), '../../supabase/functions/send-push', fileName);
  const fromRoot = resolve(process.cwd(), 'supabase/functions/send-push', fileName);
  const target = existsSync(fromMobile) ? fromMobile : fromRoot;
  return readFileSync(target, 'utf8').replace(/\\'/g, "'");
}

describe('Contextual Push Notification Messages & Server Parity', () => {
  it('keeps 100% catalog parity between client preview and Supabase send-push function', () => {
    const frSource = `${loadEdgeSource('messagesFr.ts')}\n${loadEdgeSource('messagesComebackFr.ts')}`;
    const enSource = `${loadEdgeSource('messagesEn.ts')}\n${loadEdgeSource('messagesComebackEn.ts')}`;
    const scenarios = Object.keys(FR_PUSH_CATALOG) as (keyof typeof FR_PUSH_CATALOG)[];
    expect(scenarios.length).toBe(8);

    for (const scenario of scenarios) {
      expect(FR_PUSH_CATALOG[scenario].length).toBeGreaterThanOrEqual(3);
      expect(EN_PUSH_CATALOG[scenario].length).toBeGreaterThanOrEqual(3);
      for (const tpl of FR_PUSH_CATALOG[scenario]) {
        expect(frSource).toContain(`key: '${tpl.key}'`);
        expect(frSource).toContain(`title: '${tpl.title}'`);
        expect(frSource).toContain(`body: '${tpl.body}'`);
        expect(frSource).toContain(`url: '${tpl.url}'`);
      }
      for (const tpl of EN_PUSH_CATALOG[scenario]) {
        expect(enSource).toContain(`key: '${tpl.key}'`);
        expect(enSource).toContain(`title: '${tpl.title}'`);
        expect(enSource).toContain(`body: '${tpl.body}'`);
        expect(enSource).toContain(`url: '${tpl.url}'`);
      }
    }
  });

  it('resolves contextual scenario by Duolingo-style retention priority', () => {
    const base = {
      locale: 'fr' as const,
      currentLevel: 8,
      winStreak: 1,
      lives: 4,
      isArenaUnlocked: false,
      daysInactive: 1,
    };
    expect(resolvePushScenario({ ...base, daysInactive: 8 })).toBe('comeback_7d');
    expect(resolvePushScenario({ ...base, daysInactive: 4 })).toBe('comeback_3d');
    expect(resolvePushScenario({ ...base, winStreak: 4 })).toBe('streak_at_risk');
    expect(resolvePushScenario({ ...base, lives: 5 })).toBe('lives_full');
    expect(resolvePushScenario({ ...base, currentLevel: 24, isArenaUnlocked: true })).toBe(
      'arena_unlocked',
    );
    expect(resolvePushScenario({ ...base, daysInactive: 2 })).toBe('daily_challenge');
    expect(resolvePushScenario({ ...base })).toBe('level_progress');
    expect(resolvePushScenario({ ...base, currentLevel: 1 })).toBe('daily_general');
  });

  it('generates short interpolated messages in FR/EN and avoids repeating lastMessageKey', () => {
    const msg1 = pickClientPushMessage(
      {
        locale: 'fr',
        currentLevel: 15,
        winStreak: 4,
        lives: 5,
        isArenaUnlocked: false,
        daysInactive: 1,
        lastMessageKey: 'streak_1',
      },
      { random: 0 },
    );
    expect(msg1.scenario).toBe('streak_at_risk');
    expect(msg1.messageKey).not.toBe('streak_1');
    expect(msg1.body.length).toBeLessThanOrEqual(75);
    expect(msg1.title).toContain('4');

    const msgEn = pickClientPushMessage(
      {
        locale: 'en',
        currentLevel: 15,
        winStreak: 0,
        lives: 3,
        isArenaUnlocked: false,
        daysInactive: 1,
      },
      { random: 0 },
    );
    expect(msgEn.scenario).toBe('level_progress');
    expect(msgEn.title).toContain('15');
  });
});
