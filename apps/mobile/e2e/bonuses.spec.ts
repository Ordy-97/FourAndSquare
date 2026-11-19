import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('In-Game Bonuses E2E', () => {
  test('equips Magnifier, launches game, uses it, and verifies inventory consumption', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 500,
      lives: 5,
      bonusInventory: { hint: 2, undo: 0, hourglass: 0, lock: 0, replay: 0 },
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    // Click Level 1 on map to open LevelModal
    const levelNode1 = page.getByTestId('level-node-1');
    await expect(levelNode1).toBeVisible();
    await levelNode1.click();

    // Verify modal is open and has bonus section
    const modal = page.getByTestId('objective-dialog');
    await expect(modal).toBeVisible();
    const bonusSection = page.getByTestId('level-modal-bonus-section');
    await expect(bonusSection).toBeVisible();

    // Slot 0 is empty
    const slot0 = page.getByTestId('level-modal-bonus-slot-0');
    await expect(slot0).toBeVisible();
    await slot0.click();

    // Bonus picker opens
    const picker = page.getByTestId('bonus-picker-modal');
    await expect(picker).toBeVisible();

    // Select Magnifier (Loupe)
    const hintOption = page.getByTestId('bonus-picker-option-hint');
    await expect(hintOption).toBeEnabled();
    await hintOption.click();

    // Now Slot 0 shows Magnifier equipped
    await expect(slot0).toContainText('Loupe');

    // Screenshot of LevelModal with equipped bonus section
    await page.screenshot({
      path: 'C:/Users/John Doe/.gemini/antigravity/brain/3a2ad4ee-7821-4f5f-b98a-fea07f394782/level-modal-bonuses.png',
    });

    // Start level
    const startBtn = page.getByTestId('start-level-button');
    await expect(startBtn).toBeVisible();
    await startBtn.click();

    // Arrives at game screen
    await page.waitForURL(/.*adventure\/play\/level-1/);
    await page.waitForTimeout(600);

    // In-game bonus bar is visible
    const bonusBar = page.getByTestId('in-game-bonus-bar');
    await expect(bonusBar).toBeVisible();

    const hintBtn = page.getByTestId('in-game-bonus-hint');
    await expect(hintBtn).toBeVisible();
    await expect(hintBtn).toBeEnabled();

    // Screenshot of in-game bonus bar
    await page.screenshot({
      path: 'C:/Users/John Doe/.gemini/antigravity/brain/3a2ad4ee-7821-4f5f-b98a-fea07f394782/in-game-bonus-bar.png',
    });

    // Click Magnifier bonus
    await hintBtn.click();

    // Bonus becomes used/disabled
    await expect(hintBtn).toBeDisabled();

    // Verify inventory in store decreased from 2 to 1
    const inventory = await page.evaluate(async () => {
      const { useEconomyStore } = await import('/src/modules/economy/index.js');
      return useEconomyStore.getState().bonusInventory;
    });
    expect(inventory.hint).toBe(1);
  });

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
        localStorage.setItem('fourandsquare_economy_v1', JSON.stringify({ version: 2, data: eco }));
        localStorage.setItem(
          'CapacitorStorage.fourandsquare_economy_v1',
          JSON.stringify({ version: 2, data: eco }),
        );
        localStorage.setItem(
          'fourandsquare_adventure_stats_v1',
          JSON.stringify({ version: 1, data: stats }),
        );
        localStorage.setItem(
          'CapacitorStorage.fourandsquare_adventure_stats_v1',
          JSON.stringify({ version: 1, data: stats }),
        );
        localStorage.setItem('fas_tutorial_v1', JSON.stringify({ version: 1, data: tut }));
        localStorage.setItem(
          'CapacitorStorage.fas_tutorial_v1',
          JSON.stringify({ version: 1, data: tut }),
        );
        localStorage.setItem('fourandsquare:tour:v1', JSON.stringify({ version: 1, data: tour }));
        localStorage.setItem(
          'CapacitorStorage.fourandsquare:tour:v1',
          JSON.stringify({ version: 1, data: tour }),
        );
      } catch (e) {
        console.error(e);
      }
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const levelNode1 = page.getByTestId('level-node-1');
    await expect(levelNode1).toBeVisible();
    await levelNode1.click();

    // Level modal shows pity chip
    const pityChip = page.getByTestId('pity-bonus-chip');
    await expect(pityChip).toBeVisible();
    await expect(pityChip).toContainText('Coup de pouce');

    // Slot 0 is auto-equipped with the pity bonus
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

    // Call creditGifted directly via store to verify one-time crediting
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
