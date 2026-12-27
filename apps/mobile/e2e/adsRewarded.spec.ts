import { expect, test, type Page } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupLocalStorage } from './testStorage.js';

interface AdsE2eWindow {
  __FAS_ADS_E2E__?: {
    consentStatus?: string;
    canRequestAds?: boolean;
    privacyOptionsRequired?: boolean;
    formShown?: boolean;
    rewardedOutcome?: 'rewarded' | 'closed_early' | 'failed';
    rewardedDelayMs?: number;
    calls?: Array<{ method: string; placement?: string }>;
  };
}

function buildCompleted(upTo: number): Record<string, { stars: number }> {
  const out: Record<string, { stars: number }> = {};
  for (let i = 1; i <= upTo; i += 1) out[String(i)] = { stars: 3 };
  return out;
}

async function initEnv(page: Page, withFakeAds: boolean, eco: Record<string, unknown>) {
  if (withFakeAds) {
    await page.addInitScript(() => {
      (window as AdsE2eWindow).__FAS_ADS_E2E__ = {
        consentStatus: 'obtained',
        canRequestAds: true,
        privacyOptionsRequired: false,
        formShown: false,
        rewardedOutcome: 'rewarded',
        rewardedDelayMs: 50,
        calls: [],
      };
    });
  }
  await page.addInitScript(setupLocalStorage, eco);
  await page.addInitScript(() => {
    const flags = JSON.stringify({ rewards: false, discovery: false });
    localStorage.setItem('fas_dev_feature_flags', flags);
    localStorage.setItem('CapacitorStorage.fas_dev_feature_flags', flags);
  });
}

async function setLivesInStorage(page: Page, lives: number) {
  await page.evaluate((n) => {
    const raw =
      localStorage.getItem('CapacitorStorage.fourandsquare_economy_v1') ??
      localStorage.getItem('fourandsquare_economy_v1');
    if (!raw) return;
    const p = JSON.parse(raw) as { version: number; data: Record<string, unknown> };
    p.data.lives = n;
    p.data.lastLifeLostTimestamp = n < 5 ? Date.now() : null;
    const s = JSON.stringify(p);
    localStorage.setItem('fourandsquare_economy_v1', s);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', s);
  }, lives);
}

async function openLevelModal(page: Page, levelNum: number) {
  const node = page.getByTestId(`level-node-${levelNum}`);
  await node.scrollIntoViewIfNeeded();
  await node.click();
  await expect(page.getByTestId('objective-dialog')).toBeVisible();
}

test('(a) shows no rewarded video button before chapter 1 is completed', async ({ page }) => {
  await initEnv(page, true, {
    xp: 300,
    coins: 500,
    lives: 0,
    lastLifeLostTimestamp: Date.now(),
    completedLevels: buildCompleted(5),
  });
  await page.goto('/#/');
  await openLevelModal(page, 6);
  await expect(page.getByTestId('no-lives-container')).toBeVisible();
  await expect(page.locator('[data-testid^="rewarded-ad-button"]')).toHaveCount(0);
  await setLivesInStorage(page, 5);
  await page.goto('/?r=1#/adventure/play/level-6', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, false);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('[data-testid^="rewarded-ad-button"]')).toHaveCount(0);
});

test('(b) lets player watch video at 0 lives after chapter 1 and launch level', async ({
  page,
}) => {
  await initEnv(page, true, {
    xp: 400,
    coins: 500,
    lives: 1,
    lastLifeLostTimestamp: null,
    completedLevels: buildCompleted(6),
  });
  await page.goto('/#/adventure/play/level-7');
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, false);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
  await page.getByTestId('result-back-to-map-button').click();

  await expect(page.getByTestId('adventure-map')).toBeVisible();
  await openLevelModal(page, 7);
  await expect(page.getByTestId('no-lives-container')).toBeVisible();
  await page.getByTestId('rewarded-ad-button-life').click();
  await expect(page.getByTestId('start-level-button')).toBeVisible({ timeout: 8000 });
  await expect(page.getByTestId('economy-lives-indicator')).toContainText('1/5');
  await page.getByTestId('start-level-button').click();
  await expect(page.getByTestId('board-canvas')).toBeVisible();
});

test('(c) doubles victory coins on VictoryModal and hides the button afterwards', async ({
  page,
}) => {
  await initEnv(page, true, {
    xp: 400,
    coins: 1000,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: buildCompleted(6),
  });
  await page.goto('/#/adventure/play/level-7');
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, true);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });

  const doubleBtn = page.getByTestId('rewarded-ad-button-doubleCoins');
  await expect(doubleBtn).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId('result-coins-pill')).toContainText('+100');
  await doubleBtn.click();
  await expect(doubleBtn).toHaveCount(0, { timeout: 8000 });
  await expect(page.getByTestId('result-coins-pill')).toContainText('+200', { timeout: 5000 });

  const coins = await page.evaluate(() => {
    const raw =
      localStorage.getItem('CapacitorStorage.fourandsquare_economy_v1') ??
      localStorage.getItem('fourandsquare_economy_v1');
    return raw ? ((JSON.parse(raw) as { data?: { coins?: number } }).data?.coins ?? null) : null;
  });
  expect(coins).toBe(1200);
});

test('(d) hides all rewarded video buttons everywhere on PWA (NoopAdsAdapter)', async ({
  page,
}) => {
  await initEnv(page, false, {
    xp: 2600,
    coins: 1000,
    lives: 0,
    lastLifeLostTimestamp: Date.now(),
    completedLevels: buildCompleted(18),
    shopUnlocked: true,
  });
  await page.goto('/#/');
  await openLevelModal(page, 19);
  await expect(page.getByTestId('no-lives-container')).toBeVisible();
  await expect(page.locator('[data-testid^="rewarded-ad-button"]')).toHaveCount(0);

  await page.goto('/#/shop');
  await expect(page.getByTestId('shop-card-video-life')).toHaveCount(0);
  await expect(page.locator('[data-testid^="rewarded-ad-button"]')).toHaveCount(0);

  await setLivesInStorage(page, 5);
  await page.goto('/?r=1#/adventure/play/level-19', { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('board-canvas')).toBeVisible();
  await triggerDebugGameOver(page, true);
  await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('[data-testid^="rewarded-ad-button"]')).toHaveCount(0);
});
