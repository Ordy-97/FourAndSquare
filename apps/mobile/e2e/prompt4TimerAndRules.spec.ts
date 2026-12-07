import { expect, test } from '@playwright/test';
import { clickCell } from './onboardingHelpers.js';
import { clearSeenRuleVariants } from './prompt3Helpers.js';
import { setupUnlockedLevels } from './testStorage.js';

function seedRandom(): void {
  const orig = crypto.getRandomValues.bind(crypto);
  Object.defineProperty(crypto, 'getRandomValues', {
    configurable: true,
    value: <T extends ArrayBufferView | null>(arr: T): T => {
      if (arr instanceof Uint32Array && arr.length === 1) {
        arr[0] = 0;
        return arr;
      }
      return orig(arr);
    },
  });
}

test.describe('Prompt 4 Timers, Rule Visuals & Early Tactical Feedback E2E', () => {
  test('1. Sprint timer (level 9) shows sprint minigrid and stays frozen until NewRuleSheet dismissed', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 9, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-9');

    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'sprint_timer');
    await expect(page.getByTestId('minigrid-sprint-timer')).toBeVisible();

    const counter = page.getByTestId('total-time-counter');
    await expect(counter).toContainText('60 s');
    await page.waitForTimeout(2100);
    await expect(counter).toContainText('60 s');

    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();
    await page.waitForTimeout(2200);
    await expect(counter).not.toContainText('60 s');
  });

  test('2. Chrono turn (level 11) shows chrono minigrid and pauses turn timer until dismissal', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 11, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-11');

    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'chrono_turn');
    await expect(page.getByTestId('minigrid-chrono-turn')).toBeVisible();

    const timer = page.getByTestId('turn-timer');
    await expect(timer).toContainText('10 s');
    await page.waitForTimeout(2100);
    await expect(timer).toContainText('10 s');

    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();
    await page.waitForTimeout(2200);
    await expect(timer).not.toContainText('10 s');
  });

  test('3. Early level fork feedback ("Double menace") triggers on Level 2', async ({ page }) => {
    await page.addInitScript(seedRandom);
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 3 });
    await page.goto('/#/adventure/play/level-2');

    const introCard = page.getByTestId('opponent-intro-card');
    await expect(introCard).toBeVisible({ timeout: 4000 });
    await introCard.click();
    await expect(introCard).not.toBeVisible();

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    await clickCell(page, 1, 2);
    await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'true', {
      timeout: 2000,
    });
    await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true', {
      timeout: 3000,
    });
    await clickCell(page, 3, 1);
    await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'true', {
      timeout: 2000,
    });
    await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true', {
      timeout: 3000,
    });
    await clickCell(page, 2, 1);

    await expect(canvas).toHaveAttribute('data-reaction-kind', 'fork', { timeout: 3000 });
    await expect(canvas).toHaveAttribute('data-reaction-label', 'Double menace');
  });

  test('4. Level 54 presents tilted square NewRuleSheet once and never re-opens after dismiss', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 54, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-54');

    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'shape_tilted');
    await expect(page.getByTestId('minigrid-shape-tilted')).toBeVisible();

    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();

    await page.reload();
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(400);
    await expect(sheet).not.toBeVisible();
  });
});
