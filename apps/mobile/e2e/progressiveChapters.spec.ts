import { expect, test } from '@playwright/test';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('Progressive Chapter Display & Cloud Horizon E2E', () => {
  test('fresh player in Chapter 1 sees Chapters 1-2 and cloud horizon hiding Chapters 3-8', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    await expect(page.getByTestId('chapter-section-1')).toBeVisible();
    await expect(page.getByTestId('chapter-section-2')).toBeVisible();
    await expect(page.getByTestId('chapter-section-3')).toHaveCount(0);

    const cloud = page.getByTestId('map-cloud-horizon');
    await cloud.scrollIntoViewIfNeeded();
    await expect(cloud).toBeVisible();
    await expect(cloud).toContainText('+6 chapitres à découvrir');
  });

  test('player in Chapter 3 sees up to Chapter 4 and clouds hiding Chapters 5-8', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 15, stars: 3 });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    await expect(page.getByTestId('chapter-section-3')).toBeVisible();
    await expect(page.getByTestId('chapter-section-4')).toBeVisible();
    await expect(page.getByTestId('chapter-section-5')).toHaveCount(0);

    const cloud = page.getByTestId('map-cloud-horizon');
    await cloud.scrollIntoViewIfNeeded();
    await expect(cloud).toBeVisible();
    await expect(cloud).toContainText('+4 chapitres à découvrir');
  });

  test('player in Chapter 7+ sees all 8 chapters without cloud horizon', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 55, stars: 3 });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    await expect(page.getByTestId('chapter-section-8')).toBeVisible();
    await expect(page.getByTestId('map-cloud-horizon')).toHaveCount(0);
  });
});
