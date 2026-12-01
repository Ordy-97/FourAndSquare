import { expect, test } from '@playwright/test';
import { enableFeedbackE2eMode, getFeedbackEntries, triggerEndGame } from './feedbackHelpers.js';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('Player Feedback E2E', () => {
  test('1. Settings manual negative feedback sends entry with automatic context', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.addInitScript(enableFeedbackE2eMode);
    await page.goto('/#/settings');

    await page.getByTestId('settings-feedback-button').click();
    await expect(page.getByTestId('feedback-sheet')).toBeVisible();
    await page.getByTestId('feedback-sentiment-negative').click();
    await page.getByTestId('feedback-category-bug').click();
    await page.getByTestId('feedback-message-input').fill('Bug sur le menu');
    await page.getByTestId('feedback-submit-btn').click();

    await expect(page.getByTestId('feedback-confirmation')).toBeVisible();
    const entries = await getFeedbackEntries(page);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      kind: 'manual',
      sentiment: 'negative',
      categories: ['bug'],
      message: 'Bug sur le menu',
      context: { screen: 'settings', platform: 'web', language: 'fr', theme: 'light' },
    });
  });

  test('2. Boss level 12 victory shows sentiment row; positive tap stops future boss prompts', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 23, stars: 3 });
    await page.addInitScript(enableFeedbackE2eMode);
    await page.goto('/#/adventure/play/level-12');

    await triggerEndGame(page, true);
    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByTestId('feedback-sentiment-row')).toBeVisible({ timeout: 5000 });

    await page.getByTestId('feedback-sentiment-positive').click();
    await expect(page.getByTestId('feedback-sentiment-thanks')).toBeVisible();
    const entries = await getFeedbackEntries(page);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      kind: 'survey',
      sentiment: 'positive',
      context: { levelId: 'level-12' },
    });

    await page.goto('/#/adventure/play/level-22');
    await triggerEndGame(page, true);
    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.waitForTimeout(2000);
    await expect(page.getByTestId('feedback-sentiment-row')).not.toBeVisible();
  });

  test('3. Non-boss level 7 and level 6 victories never show sentiment row', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 15, stars: 3 });
    await page.addInitScript(enableFeedbackE2eMode);

    for (const lvl of ['level-6', 'level-7']) {
      await page.goto(`/#/adventure/play/${lvl}`);
      await triggerEndGame(page, true);
      await expect(page.getByTestId('result-dialog')).toBeVisible();
      await page.waitForTimeout(1800);
      await expect(page.getByTestId('feedback-sentiment-row')).not.toBeVisible();
    }
  });

  test('4. 3 consecutive defeats show difficulty chip; 1 tap sends once and hides on 4th defeat', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 10, stars: 3 });
    await page.addInitScript(enableFeedbackE2eMode);
    await page.goto('/#/adventure/play/level-7');

    for (let i = 1; i <= 2; i += 1) {
      await triggerEndGame(page, false);
      await expect(page.getByTestId('result-dialog')).toBeVisible();
      await expect(page.getByTestId('feedback-difficulty-chip')).not.toBeVisible();
      await page.getByTestId('result-retry-button').click();
    }

    await triggerEndGame(page, false);
    await expect(page.getByTestId('feedback-difficulty-chip')).toBeVisible();
    await page.getByTestId('feedback-difficulty-chip').click();
    await expect(page.getByTestId('feedback-difficulty-reported')).toBeVisible();

    const entries = await getFeedbackEntries(page);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      kind: 'difficulty',
      categories: ['tooHard'],
      context: { levelId: 'level-7', consecutiveFailures: 3 },
    });

    await page.getByTestId('result-retry-button').click();
    await triggerEndGame(page, false);
    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByTestId('feedback-difficulty-chip')).not.toBeVisible();
  });

  test('5. Offline submission queues locally and flushes once when back online', async ({
    page,
    context,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.addInitScript(enableFeedbackE2eMode);
    await page.goto('/#/settings');

    await context.setOffline(true);
    await page.getByTestId('settings-feedback-button').click();
    await page.getByTestId('feedback-category-idea').click();
    await page.getByTestId('feedback-message-input').fill('Mode hors ligne');
    await page.getByTestId('feedback-submit-btn').click();

    await expect(page.getByTestId('feedback-confirmation')).toContainText('connecté');
    expect(await getFeedbackEntries(page)).toHaveLength(0);

    await context.setOffline(false);
    await expect.poll(async () => (await getFeedbackEntries(page)).length).toBe(1);
    const entries = await getFeedbackEntries(page);
    expect(entries[0]?.message).toBe('Mode hors ligne');
  });

  test('6. Post-victory next-level sequence stays intact after opening and closing feedback sheet', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 13, stars: 3 });
    await page.addInitScript(enableFeedbackE2eMode);
    await page.goto('/#/adventure/play/level-12');

    await triggerEndGame(page, true);
    await expect(page.getByTestId('feedback-sentiment-row')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('feedback-sentiment-neutral').click();
    await expect(page.getByTestId('feedback-sheet')).toBeVisible();

    await page.getByTestId('feedback-sheet-close').click();
    await expect(page.getByTestId('feedback-sheet')).not.toBeVisible();
    await expect(page.getByTestId('result-dialog')).toBeVisible();

    await page.getByTestId('result-next-level-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('objective-dialog').getByText('Niveau 13')).toBeVisible();
  });
});
