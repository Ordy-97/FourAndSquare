import { describe, expect, it } from 'vitest';

interface SubRow {
  readonly id: string;
  readonly device_id?: string | null;
  readonly user_id?: string | null;
  readonly endpoint: string;
  readonly p256dh: string | null;
  readonly auth: string | null;
  readonly locale: string;
  readonly timezone: string;
  readonly utc_offset_minutes: number;
  readonly preferred_hour: number;
  readonly is_enabled: boolean;
  readonly last_played_at: string;
  readonly last_notified_at: string | null;
  readonly last_message_key: string | null;
  readonly last_daily_notified_date?: string | null;
  readonly last_daily_message_key?: string | null;
  readonly current_level: number;
  readonly win_streak: number;
  readonly lives: number;
  readonly is_arena_unlocked: boolean;
}

type EligFn = (input: {
  sub: SubRow;
  now: Date;
  utcDateKey: string;
  solvedDeviceIds: ReadonlySet<string>;
  solvedUserIds: ReadonlySet<string>;
}) => boolean;

interface EligibilityMod {
  DAILY_CHALLENGE_TAG: string;
  toUtcDateKey(now: Date): string;
  isEligibleForDailyChallengePush: EligFn;
  buildDailyChallengePushPayload(
    sub: SubRow,
    now: Date,
    random?: number,
  ): { title: string; url: string; tag: string; messageKey: string; scenario: string };
}

interface MessagesMod {
  resolveScenario(ctx: Record<string, unknown>, requested?: string): string;
}

async function loadSendPush<T>(file: string): Promise<T> {
  const mods = import.meta.glob('../../../../../../supabase/functions/send-push/*.ts');
  const hit = Object.entries(mods).find(([p]) => p.endsWith(`/${file}`));
  if (!hit) throw new Error(`${file} not found`);
  return (await hit[1]()) as T;
}

const makeSub = (overrides: Partial<SubRow> = {}): SubRow => ({
  id: 'sub-1',
  device_id: 'dev-1',
  user_id: 'user-1',
  endpoint: 'https://push.example.com/1',
  p256dh: 'k',
  auth: 'a',
  locale: 'fr',
  timezone: 'Europe/Paris',
  utc_offset_minutes: 60,
  preferred_hour: 17,
  is_enabled: true,
  last_played_at: '2026-12-28T09:00:00Z',
  last_notified_at: '2026-12-28T08:00:00Z',
  last_message_key: 'level_1',
  last_daily_notified_date: null,
  last_daily_message_key: null,
  current_level: 5,
  win_streak: 0,
  lives: 5,
  is_arena_unlocked: false,
  ...overrides,
});

const EMPTY = new Set<string>();

describe('independent 13:00 daily challenge push', () => {
  it('matches 13:00 local time across winter, summer and Americas timezones', async () => {
    const m = await loadSendPush<EligibilityMod>('dailyChallengeEligibility.ts');
    const ok = (iso: string, tz = 'Europe/Paris', off = 60) => {
      const now = new Date(iso);
      const sub = makeSub({ timezone: tz, utc_offset_minutes: off });
      const args = { sub, now, utcDateKey: m.toUtcDateKey(now), solvedDeviceIds: EMPTY };
      return m.isEligibleForDailyChallengePush({ ...args, solvedUserIds: EMPTY });
    };
    expect(ok('2026-12-28T12:00:00Z')).toBe(true);
    expect(ok('2026-07-15T11:00:00Z')).toBe(true);
    expect(ok('2026-12-28T18:00:00Z', 'America/Montreal', -300)).toBe(true);
  });

  it('ignores other notifications, preferred_hour, and recent/old play', async () => {
    const m = await loadSendPush<EligibilityMod>('dailyChallengeEligibility.ts');
    const now = new Date('2026-12-28T12:00:00Z');
    const cases: Partial<SubRow>[] = [
      { last_played_at: '2026-12-28T11:30:00Z' },
      { last_notified_at: '2026-12-28T11:00:00Z' },
      { preferred_hour: 21 },
      { last_played_at: '2026-11-01T10:00:00Z', last_notified_at: '2026-12-27T12:00:00Z' },
    ];
    for (const c of cases) {
      const args = { sub: makeSub(c), now, utcDateKey: '2026-12-28', solvedDeviceIds: EMPTY };
      expect(m.isEligibleForDailyChallengePush({ ...args, solvedUserIds: EMPTY })).toBe(true);
    }
  });

  it('excludes wrong hour, disabled, locked, solved today, or already notified', async () => {
    const m = await loadSendPush<EligibilityMod>('dailyChallengeEligibility.ts');
    const at13 = new Date('2026-12-28T12:00:00Z');
    const chk = (sub: SubRow, now = at13, dev = EMPTY, usr = EMPTY) =>
      m.isEligibleForDailyChallengePush({
        sub,
        now,
        utcDateKey: '2026-12-28',
        solvedDeviceIds: dev,
        solvedUserIds: usr,
      });
    expect(chk(makeSub(), new Date('2026-12-28T11:00:00Z'))).toBe(false);
    expect(chk(makeSub(), new Date('2026-12-28T13:00:00Z'))).toBe(false);
    expect(chk(makeSub({ is_enabled: false }))).toBe(false);
    expect(chk(makeSub({ current_level: 3 }))).toBe(false);
    expect(chk(makeSub({ last_daily_notified_date: '2026-12-28' }))).toBe(false);
    expect(chk(makeSub(), at13, new Set(['dev-1']))).toBe(false);
    expect(chk(makeSub(), at13, EMPTY, new Set(['user-1']))).toBe(false);
  });

  it('builds FR/EN payloads and drops daily_challenge from auto rules', async () => {
    const elig = await loadSendPush<EligibilityMod>('dailyChallengeEligibility.ts');
    const msgs = await loadSendPush<MessagesMod>('messages.ts');
    const now = new Date('2026-12-28T12:00:00Z');
    const prev = makeSub({ last_daily_message_key: 'daily_chal_1' });
    const fr = elig.buildDailyChallengePushPayload(prev, now, 0);
    expect(fr).toMatchObject({ scenario: 'daily_challenge', url: '/#/daily' });
    expect(fr.tag).toBe(elig.DAILY_CHALLENGE_TAG);
    expect(fr.messageKey).not.toBe('daily_chal_1');
    expect(elig.buildDailyChallengePushPayload(makeSub({ locale: 'en' }), now, 0).title).toMatch(
      /Daily Challenge/,
    );
    const ctx = {
      locale: 'fr',
      currentLevel: 8,
      winStreak: 0,
      lives: 4,
      isArenaUnlocked: false,
      daysInactive: 2,
    };
    expect(msgs.resolveScenario(ctx)).toBe('level_progress');
    expect(msgs.resolveScenario(ctx, 'daily_challenge')).toBe('daily_challenge');
  });
});
