import { expect, test } from '@playwright/test';
import { clickEndGameContinue } from './endGameHelpers.js';
import { clickCell } from './onboardingHelpers.js';
import {
  clearSeenRuleVariants,
  completeLvl1Stage3,
  initCleanLvl1Storage,
  passCleanSplashToLevel1,
} from './prompt3Helpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Prompt 3 Comprehension: Clean Splash, Coach Welcome, Dynamic Hints & Level 5', () => {
  test('1. Clean splash -> Level 1 CoachWelcomeOverlay -> oops/dynamic hints -> win -> skip replay', async ({
    page,
  }) => {
    await page.addInitScript(initCleanLvl1Storage);
    await passCleanSplashToLevel1(page);
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/, { timeout: 5000 });

    const welcomeOverlay = page.getByTestId('coach-welcome-overlay');
    await expect(welcomeOverlay).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('coach-welcome-mascot')).toHaveAttribute(
      'data-expression',
      'happy',
    );
    await expect(page.getByText(/Bienvenue dans FourAndSquare/)).toBeVisible();
    await page.getByTestId('coach-welcome-start-btn').click();
    await expect(welcomeOverlay).not.toBeVisible({ timeout: 3000 });

    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(550);
    const indicator = page.getByTestId('guided-stage-indicator');
    await expect(indicator).toHaveAttribute('data-stage-index', '0');

    await clickCell(page, 0, 0);
    await expect(page.getByTestId('coach-mascot')).toHaveAttribute('data-expression', 'oops');
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.tapRingHint',
    );

    await clickCell(page, 2, 2);
    await expect(indicator).toHaveAttribute('data-stage-index', '1', { timeout: 3000 });
    await page.waitForTimeout(500);

    await clickCell(page, 2, 1);
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.oneCornerLeft',
    );
    await clickCell(page, 2, 2);
    await expect(indicator).toHaveAttribute('data-stage-index', '2', { timeout: 3000 });
    await page.waitForTimeout(500);

    await completeLvl1Stage3(page);
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-completed-message',
      'adventure.tutorial.firstSquareDone',
    );
    await clickEndGameContinue(page);
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await page
      .getByRole('button', { name: /Fermer|Rejouer/i })
      .first()
      .click();

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await expect(welcomeOverlay).not.toBeVisible();
    await expect(page.getByTestId('guided-stage-indicator')).not.toBeVisible();
  });

  test('2. NewRuleSheet shown once on Level 6 (move_limit, zero Mode FAT jargon) & reviewable via ⓘ', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 6, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-6');
    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'move_limit');
    await expect(page.getByTestId('new-rule-minigrid')).toBeVisible();
    await expect(page.getByTestId('minigrid-move-counter')).toBeVisible();
    await expect(sheet).not.toContainText('Mode FAT');
    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();

    await page.reload();
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(400);
    await expect(sheet).not.toBeVisible();
    await expect(page.locator('body')).not.toContainText('Mode FAT');

    await page.getByTestId('objective-reminder-line').click();
    await page.getByTestId('review-rule-button').click();
    await expect(sheet).toBeVisible();
    await page.getByTestId('new-rule-confirm-btn').click();
  });

  test('3. Level 5 shows Nested/Big NewRuleSheet alone, then playable nested 1x1 -> big 2x2 win', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 5, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-5');
    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'nested_big_squares');
    await expect(page.getByTestId('new-rule-next-btn')).not.toBeVisible();
    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(550);
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.mascotNestedReady',
      { timeout: 3000 },
    );
    await expect(canvas).toHaveAttribute('data-hint-point', '2,2');
    await clickCell(page, 2, 2);

    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.mascotBigSquare',
      { timeout: 3000 },
    );
    await expect(canvas).toHaveAttribute('data-hint-point', '3,2');
    await clickCell(page, 3, 2);

    await expect(canvas).toHaveAttribute('data-square-size-label', '2×2', { timeout: 2000 });
    await clickEndGameContinue(page);
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Victoire !')).toBeVisible();
  });

  test('4. Chapter 2 Level 8 shows Obstacles NewRuleSheet alone and immediate opening objective in CoachStrip', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 8, stars: 3 });
    await page.addInitScript(clearSeenRuleVariants);
    await page.goto('/#/adventure/play/level-8');
    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'obstacles');
    await expect(page.getByTestId('minigrid-blocked-cross')).toBeVisible();
    await expect(page.getByTestId('new-rule-next-btn')).not.toBeVisible();
    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();

    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.objectives.obstacles',
      { timeout: 3000 },
    );
  });
});
