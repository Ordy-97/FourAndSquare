import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('In-Game Bonuses E2E', () => {
  test('equips Magnifier, launches game, uses it, and verifies inventory consumption', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 500,
      lives: 5,
      shopUnlocked: true,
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
});
