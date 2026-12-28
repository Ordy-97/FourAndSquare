import { expect, type Locator, type Page } from '@playwright/test';

export interface DailySeedOptions {
  readonly unlockLevel3: boolean;
  readonly nowMs: number;
}

const STATIC_SEED_ENTRIES: Record<string, unknown> = {
  fas_dev_feature_flags: { sanctuaries: false, dailyPlus: false, rewards: false, ads: false },
  fas_tutorial_v1: {
    version: 1,
    data: { completedStepIds: [], seenIntroKeys: ['level1'], firstLaunchDone: true },
  },
  'fourandsquare:tour:v1': {
    version: 1,
    data: {
      completedTourIds: [
        'level1-onboarding-v1',
        'level1-reminder-v1',
        'level1-aids-v1',
        'level1-hint-v1',
        'map-sanctuary-v1',
        'map-daily-v1',
        'map-league-v1',
        'map-carnet-v1',
        'map-shop-v1',
      ],
      skippedTourIds: [],
      completedStepIds: [],
    },
  },
};

function buildSeedEntries(unlockLevel3: boolean, nowMs: number): Record<string, unknown> {
  const completedLevels = unlockLevel3
    ? {
        '1': { stars: 3, firstWinBonusAwarded: true },
        '2': { stars: 3, firstWinBonusAwarded: true },
        '3': { stars: 3, firstWinBonusAwarded: true },
      }
    : { '1': { stars: 3, firstWinBonusAwarded: true } };

  return {
    ...STATIC_SEED_ENTRIES,
    fourandsquare_economy_v1: {
      version: 2,
      data: {
        xp: unlockLevel3 ? 30 : 10,
        coins: 100,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels,
        winStreak: 1,
        arenaUnlockSeen: false,
      },
    },
    fas_push_prompt_v1: {
      dismissedPermanently: true,
      dismissCount: 2,
      lastPromptedAt: nowMs,
      accepted: false,
      preferredHour: 17,
    },
  };
}

export async function seedDailyAppStorage(page: Page, opts: DailySeedOptions): Promise<void> {
  const entries = buildSeedEntries(opts.unlockLevel3, opts.nowMs);
  await page.addInitScript(
    ({ map, nowMs }) => {
      (window as { __FAS_DAILY_NOW__?: number }).__FAS_DAILY_NOW__ = nowMs;
      if (sessionStorage.getItem('__daily_e2e_seeded__')) return;
      sessionStorage.setItem('__daily_e2e_seeded__', '1');
      localStorage.clear();
      for (const [k, v] of Object.entries(map)) {
        const s = JSON.stringify(v);
        localStorage.setItem(k, s);
        localStorage.setItem(`CapacitorStorage.${k}`, s);
      }
      localStorage.setItem('sanctuaryCatchup_v1', '1');
      localStorage.setItem('CapacitorStorage.sanctuaryCatchup_v1', '1');
      localStorage.setItem('pwa_install_dismissed', '1');
    },
    { map: entries, nowMs: opts.nowMs },
  );
}

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
): boolean {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

export async function assertNoHudOverlap(
  card: Locator,
  hudLocators: readonly Locator[],
): Promise<void> {
  const cardBox = await card.boundingBox();
  expect(cardBox).not.toBeNull();
  if (!cardBox) return;

  for (const loc of hudLocators) {
    if ((await loc.count()) > 0 && (await loc.first().isVisible())) {
      const box = await loc.first().boundingBox();
      if (box) expect(boxesOverlap(cardBox, box)).toBe(false);
    }
  }
}
