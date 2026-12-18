import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';

test.describe('PWA Install Prompt After First Victory E2E', () => {
  test('does not show PWA install modal on first launch splash, shows it on map after first victory', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('__pwa_after_victory_seeded__')) return;
      sessionStorage.setItem('__pwa_after_victory_seeded__', '1');
      localStorage.clear();
      const tour = {
        completedTourIds: [
          'level1-onboarding-v1',
          'level1-reminder-v1',
          'level1-aids-v1',
          'level1-hint-v1',
          'map-daily-v1',
          'map-league-v1',
          'map-carnet-v1',
          'map-shop-v1',
        ],
        skippedTourIds: [],
        completedStepIds: [],
      };
      const tourJson = JSON.stringify({ version: 1, data: tour });
      localStorage.setItem('fourandsquare:tour:v1', tourJson);
      localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', tourJson);
      const tutJson = JSON.stringify({
        version: 1,
        data: {
          completedStepIds: [],
          seenIntroKeys: ['level1-welcome'],
          seenRuleVariants: [],
          firstLaunchDone: false,
        },
      });
      localStorage.setItem('fas_tutorial_v1', tutJson);
      localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tutJson);
      const pushJson = JSON.stringify({
        dismissedPermanently: true,
        dismissCount: 2,
        lastPromptedAt: Date.now(),
        accepted: false,
        preferredHour: 17,
      });
      localStorage.setItem('fas_push_prompt_v1', pushJson);
      localStorage.setItem('CapacitorStorage.fas_push_prompt_v1', pushJson);
      localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ motifs: false, sanctuaries: false, discovery: false }),
      );
    });

    await page.goto('/#/');
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/, { timeout: 10000 });
    await expect(page.getByTestId('pwa-install-modal')).not.toBeVisible();

    await page.waitForSelector('canvas');
    await triggerDebugGameOver(page, true);
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('result-close-button').click();

    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('pwa-install-modal')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('pwa-install-dismiss').click();
    await expect(page.getByTestId('pwa-install-modal')).not.toBeVisible();
  });
});
