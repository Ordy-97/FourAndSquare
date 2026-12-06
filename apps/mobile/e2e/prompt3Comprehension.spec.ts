import { expect, test } from '@playwright/test';
import { clickCell } from './onboardingHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Prompt 3 Comprehension: Welcome, Mascot, Nested 3x3 & NewRuleSheet', () => {
  test('1. Welcome screen ("Jouer") -> Level 1 guided 3 stages -> "Premier carré !" -> skip on replay', async ({
    page,
  }) => {
    await page.addInitScript(() => {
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
    });

    await page.goto('/#/');
    await expect(page.getByTestId('welcome-mascot')).toHaveAttribute('data-expression', 'happy');
    await expect(page.getByText('Bienvenue dans FourAndSquare')).toBeVisible();
    await page.getByTestId('welcome-play-button').click();

    const pwaDismiss = page.getByTestId('pwa-install-dismiss');
    await Promise.race([
      page.waitForURL(/.*#\/adventure\/play\/level-1/, { timeout: 5000 }),
      pwaDismiss.waitFor({ state: 'visible', timeout: 5000 }).then(() => pwaDismiss.click()),
    ]);

    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/, { timeout: 5000 });
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(550);
    const indicator = page.getByTestId('guided-stage-indicator');
    await expect(indicator).toHaveAttribute('data-stage-index', '0');

    await clickCell(page, 2, 2);
    await expect(indicator).toHaveAttribute('data-stage-index', '1', { timeout: 3000 });
    await page.waitForTimeout(500);
    await clickCell(page, 2, 1);
    await page.waitForTimeout(150);
    await clickCell(page, 2, 2);
    await expect(indicator).toHaveAttribute('data-stage-index', '2', { timeout: 3000 });
    await page.waitForTimeout(500);

    for (const [r, c] of [
      [1, 1],
      [1, 2],
      [2, 2],
      [2, 1],
    ] as const) {
      await clickCell(page, r, c);
      await page.waitForTimeout(150);
    }

    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-completed-message',
      'adventure.tutorial.firstSquareDone',
    );
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await page
      .getByRole('button', { name: /Fermer|Rejouer/i })
      .first()
      .click();

    // Replaying level 1 does not show guided stages again
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await expect(page.getByTestId('guided-stage-indicator')).not.toBeVisible();
  });

  test('2. NewRuleSheet shown once on Level 6 (zero Mode FAT jargon) & reviewable via ⓘ', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 6, stars: 3 });
    await page.addInitScript(() => {
      if (sessionStorage.getItem('__p3_clear_rules__')) return;
      sessionStorage.setItem('__p3_clear_rules__', '1');
      for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.data.seenRuleVariants = [];
          localStorage.setItem(k, JSON.stringify(parsed));
        }
      }
    });

    await page.goto('/#/adventure/play/level-6');
    const sheet = page.getByTestId('new-rule-sheet');
    await expect(sheet).toBeVisible({ timeout: 5000 });
    await expect(sheet).toHaveAttribute('data-rule-variant', 'race_target');
    await expect(page.getByTestId('new-rule-minigrid')).toBeVisible();
    await expect(sheet).not.toContainText('Mode FAT');

    await page.getByTestId('new-rule-confirm-btn').click();
    await expect(sheet).not.toBeVisible();

    // Reloading does NOT show NewRuleSheet automatically again
    await page.reload();
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(400);
    await expect(sheet).not.toBeVisible();
    await expect(page.locator('body')).not.toContainText('Mode FAT');

    // Reviewable anytime via ⓘ objective reminder
    await page.getByTestId('objective-reminder-line').click();
    await expect(page.getByTestId('review-rule-button')).toBeVisible();
    await page.getByTestId('review-rule-button').click();
    await expect(sheet).toBeVisible();
    await page.getByTestId('new-rule-confirm-btn').click();
  });

  test('3. Level 5 nested square demo: AI closes 3x3 -> mascot highlights inner 1x1 -> player closes', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 5, stars: 3 });
    await page.addInitScript(() => {
      if (sessionStorage.getItem('__p3_clear_nested__')) return;
      sessionStorage.setItem('__p3_clear_nested__', '1');
      for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.data.seenIntroKeys = (parsed.data.seenIntroKeys ?? []).filter(
            (x: string) => x !== 'nested-square-intro',
          );
          localStorage.setItem(k, JSON.stringify(parsed));
        }
      }
    });

    await page.goto('/#/adventure/play/level-5');
    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });

    await expect(canvas).toHaveAttribute('data-square-size-label', '3×3', { timeout: 4000 });
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.mascotNestedReady',
      { timeout: 3000 },
    );
    await expect(canvas).toHaveAttribute('data-hint-point', '2,2');
    await expect(canvas).toHaveAttribute('data-hint-square', /1,1/);

    await clickCell(page, 2, 2);
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-completed-message',
      'adventure.tutorial.mascotNestedDone',
    );
    await expect(page.getByTestId('coach-mascot')).toHaveAttribute('data-expression', 'happy');

    // Demo completes and real level 5 becomes interactive without hint-square
    await expect(canvas).not.toHaveAttribute('data-hint-square', /1,1/, { timeout: 3000 });
  });
});
