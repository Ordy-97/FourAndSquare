import { expect, test, type Page } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupLocalStorage } from './testStorage.js';

interface AdsE2eWindow {
  __FAS_ADS_E2E__?: {
    nowMs?: number;
    consentStatus?: string;
    canRequestAds?: boolean;
    privacyOptionsRequired?: boolean;
    formShown?: boolean;
    rewardedOutcome?: 'rewarded' | 'closed_early' | 'failed';
    interstitialOutcome?: 'shown' | 'failed';
    calls?: Array<{ method: string; placement?: string }>;
  };
}

const T0 = new Date(2026, 11, 26, 14, 0, 0).getTime();

function buildCompleted(upTo: number): Record<string, { stars: number }> {
  const out: Record<string, { stars: number }> = {};
  for (let i = 1; i <= upTo; i += 1) out[String(i)] = { stars: 3 };
  return out;
}

async function initInterstitialEnv(page: Page, eco: Record<string, unknown>): Promise<void> {
  await page.addInitScript(
    ({ initialNow }) => {
      (window as AdsE2eWindow).__FAS_ADS_E2E__ = {
        nowMs: initialNow,
        consentStatus: 'obtained',
        canRequestAds: true,
        privacyOptionsRequired: false,
        formShown: false,
        rewardedOutcome: 'rewarded',
        interstitialOutcome: 'shown',
        calls: [],
      };
    },
    { initialNow: T0 },
  );
  await page.addInitScript(setupLocalStorage, eco);
  await page.addInitScript(() => {
    const flags = JSON.stringify({ rewards: false, discovery: false, sanctuaries: false });
    localStorage.setItem('fas_dev_feature_flags', flags);
    localStorage.setItem('CapacitorStorage.fas_dev_feature_flags', flags);
    const rawTut = localStorage.getItem('fas_tutorial_v1');
    if (rawTut) {
      const parsed = JSON.parse(rawTut) as { version: number; data: Record<string, unknown> };
      parsed.data.hasPlayedOnlineMatch = true;
      const s = JSON.stringify(parsed);
      localStorage.setItem('fas_tutorial_v1', s);
      localStorage.setItem('CapacitorStorage.fas_tutorial_v1', s);
    }
  });
}

async function countInterstitialCalls(page: Page): Promise<number> {
  return page.evaluate(() => {
    const calls = (window as AdsE2eWindow).__FAS_ADS_E2E__?.calls ?? [];
    return calls.filter((c) => c.method === 'showInterstitial').length;
  });
}

async function advanceClockMs(page: Page, deltaMs: number): Promise<void> {
  await page.evaluate((delta) => {
    const cfg = (window as AdsE2eWindow).__FAS_ADS_E2E__;
    if (cfg && typeof cfg.nowMs === 'number') cfg.nowMs += delta;
  }, deltaMs);
}

async function finishLevelAndExit(page: Page, levelId: string, victory: boolean): Promise<void> {
  await page.goto(`/#/adventure/play/${levelId}`);
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, victory);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
  const btn = victory
    ? page.getByTestId('result-close-button')
    : page.getByTestId('result-back-to-map-button');
  await btn.click();
}

test('shows on 3rd level post-ch1, skips <4m (tooSoon), and skips after rewarded', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await initInterstitialEnv(page, {
    xp: 400,
    coins: 500,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: buildCompleted(6),
    arenaUnlockSeen: true,
  });

  await finishLevelAndExit(page, 'level-7', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  expect(await countInterstitialCalls(page)).toBe(0);

  await finishLevelAndExit(page, 'level-8', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  expect(await countInterstitialCalls(page)).toBe(0);

  await finishLevelAndExit(page, 'level-9', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  expect(await countInterstitialCalls(page)).toBe(1);

  await advanceClockMs(page, 60_000);
  await finishLevelAndExit(page, 'level-10', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  await finishLevelAndExit(page, 'level-11', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  await finishLevelAndExit(page, 'level-12', true);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  expect(await countInterstitialCalls(page)).toBe(1);

  await advanceClockMs(page, 5 * 60_000);
  await page.goto('/#/adventure/play/level-13');
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, true);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
  const doubleBtn = page.getByTestId('rewarded-ad-button-doubleCoins');
  await expect(doubleBtn).toBeVisible({ timeout: 10000 });
  await doubleBtn.click();
  await expect(doubleBtn).toHaveCount(0, { timeout: 8000 });
  await page.getByTestId('result-next-level-button').click();
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  expect(await countInterstitialCalls(page)).toBe(1);
});

test('prioritizes ArenaUnlockDialog over interstitial on level 22', async ({ page }) => {
  await initInterstitialEnv(page, {
    xp: 2300,
    coins: 1000,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: buildCompleted(21),
    arenaUnlockSeen: false,
  });

  await finishLevelAndExit(page, 'level-20', false);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  await finishLevelAndExit(page, 'level-21', false);
  await expect(page.getByTestId('adventure-map')).toBeVisible();
  await finishLevelAndExit(page, 'level-22', true);
  await expect(page.getByTestId('arena-unlock-dialog')).toBeVisible({ timeout: 8000 });
  expect(await countInterstitialCalls(page)).toBe(0);
});
