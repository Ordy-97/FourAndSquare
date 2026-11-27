import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('Bonuses Pity and Intro Credits E2E', () => {
  test('pity bonus offer appears after 3 consecutive defeats on a level', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.clear();
        const eco = {
          xp: 100,
          coins: 200,
          lives: 5,
          lastLifeLostTimestamp: null,
          completedLevels: {},
          winStreak: 0,
          shopUnlocked: true,
          bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 },
        };
        const stats = {
          levels: {
            'level-1': {
              levelId: 'level-1',
              consecutiveFailures: 3,
              attempts: 3,
              victories: 0,
              failures: 3,
              stars: 0,
            },
          },
        };
        const tut = {
          completedStepIds: [],
          seenIntroKeys: ['level1', 'level2', 'level3', 'adventure.tutorial.level6'],
          firstLaunchDone: true,
        };
        const tour = {
          completedTourIds: [
            'level1-onboarding-v1',
            'level1-reminder-v1',
            'level1-aids-v1',
            'level1-hint-v1',
          ],
          skippedTourIds: [],
          completedStepIds: [
            'level1-onboarding-v1:step-1',
            'level1-onboarding-v1:step-2',
            'level1-onboarding-v1:step-3',
          ],
        };
        for (const [k, v] of Object.entries({
          fourandsquare_economy_v1: { version: 2, data: eco },
          fourandsquare_adventure_stats_v1: { version: 1, data: stats },
          fas_tutorial_v1: { version: 1, data: tut },
          'fourandsquare:tour:v1': { version: 1, data: tour },
        })) {
          const s = JSON.stringify(v);
          localStorage.setItem(k, s);
          localStorage.setItem(`CapacitorStorage.${k}`, s);
        }
      } catch (e) {
        console.error(e);
      }
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const levelNode1 = page.getByTestId('level-node-1');
    await expect(levelNode1).toBeVisible();
    await levelNode1.click();

    const pityChip = page.getByTestId('pity-bonus-chip');
    await expect(pityChip).toBeVisible();
    await expect(pityChip).toContainText('Coup de pouce');

    const slot0 = page.getByTestId('level-modal-bonus-slot-0');
    await expect(slot0).not.toContainText('Emplacement vide');
  });

  test('credits intro gifted bonus once when intro level is launched', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 100,
      lives: 5,
      giftedLevelsCredited: [],
      bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 },
    });

    await page.goto('/#/adventure/play/level-1');
    await page.waitForTimeout(500);

    const initialGifted = await page.evaluate(async () => {
      const { useEconomyStore } = await import('/src/modules/economy/index.js');
      const credited1 = await useEconomyStore.getState().creditGifted('level-23', { hint: 3 });
      const credited2 = await useEconomyStore.getState().creditGifted('level-23', { hint: 3 });
      return {
        credited1,
        credited2,
        inventory: useEconomyStore.getState().bonusInventory,
        giftedList: useEconomyStore.getState().giftedLevelsCredited,
      };
    });

    expect(initialGifted.credited1).toBe(true);
    expect(initialGifted.credited2).toBe(false);
    expect(initialGifted.inventory.hint).toBe(3);
    expect(initialGifted.giftedList).toContain('level-23');
  });
});
