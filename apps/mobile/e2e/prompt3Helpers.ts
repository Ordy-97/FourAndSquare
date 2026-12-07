import { expect, type Page } from '@playwright/test';
import { clickCell } from './onboardingHelpers.js';

export async function completeLvl1Stage3(page: Page): Promise<void> {
  for (const [r, c] of [
    [1, 1],
    [1, 2],
    [2, 2],
    [2, 1],
  ] as const) {
    await clickCell(page, r, c);
    await page.waitForTimeout(150);
  }
}

export function initCleanLvl1Storage(): void {
  if (sessionStorage.getItem('__p3_init_1__')) return;
  sessionStorage.setItem('__p3_init_1__', '1');
  localStorage.clear();
  const tour = {
    completedTourIds: [
      'level1-onboarding-v1',
      'level1-reminder-v1',
      'level1-aids-v1',
      'level1-hint-v1',
    ],
    skippedTourIds: [],
    completedStepIds: [],
  };
  const raw = JSON.stringify({ version: 1, data: tour });
  localStorage.setItem('fourandsquare:tour:v1', raw);
  localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', raw);
}

export function clearSeenRuleVariants(): void {
  if (sessionStorage.getItem('__p3_clear_rules__')) return;
  sessionStorage.setItem('__p3_clear_rules__', '1');
  for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;
    const parsed = JSON.parse(raw);
    parsed.data.seenRuleVariants = [];
    localStorage.setItem(k, JSON.stringify(parsed));
  }
}

export async function passCleanSplashToLevel1(page: Page): Promise<void> {
  await page.goto('/#/');
  const splash = page.getByTestId('app-startup-splash');
  await splash.waitFor({ state: 'visible', timeout: 5000 });
  await expect(page.getByTestId('welcome-mascot')).not.toBeVisible();
  await expect(page.getByTestId('welcome-play-button')).not.toBeVisible();
  await splash.waitFor({ state: 'hidden', timeout: 6000 });
  const pwaDismiss = page.getByTestId('pwa-install-dismiss');
  await Promise.race([
    page.waitForURL(/.*#\/adventure\/play\/level-1/, { timeout: 5000 }),
    pwaDismiss.waitFor({ state: 'visible', timeout: 5000 }).then(() => pwaDismiss.click()),
  ]);
}
