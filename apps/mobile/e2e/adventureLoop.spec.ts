import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

test.describe('Adventure Loop E2E', () => {
  test('1. Winning level 1 updates XP, coins, and stars in top bar', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const points = [
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 2, c: 2 },
      { r: 2, c: 1 },
    ];
    for (const { r, c } of points) {
      const pt = await page.evaluate(
        (target) =>
          (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
            target.c,
            target.r,
          ),
        { r, c },
      );
      if (pt) await page.mouse.click(pt.x, pt.y);
      await page.waitForTimeout(300);
    }

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByText('Victoire !')).toBeVisible();
    await expect(page.getByText('+10 XP')).toBeVisible();
    await expect(page.getByText('+100 pièces')).toBeVisible();

    await page.getByTestId('result-close-button').click();
    await expect(page).toHaveURL(/.*#\//);

    await expect(page.getByTestId('economy-xp-indicator')).toContainText('10 XP');
    await expect(page.getByTestId('economy-coins-indicator')).toContainText('100');
    await expect(page.getByTestId('economy-stars-indicator')).toContainText('3');
  });

  test('2. Defeat at level 6 loses a life', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { lives: 5 });
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(
        false,
        'opponentWon',
      );
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByText('Défaite')).toBeVisible();
    await expect(page.getByText('-1 vie')).toBeVisible();

    await page.getByTestId('result-back-to-map-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('economy-lives-indicator')).toContainText('4/5');
  });

  test('3. Defeat at level 3 does not lose a life', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { lives: 5 });
    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(
        false,
        'opponentWon',
      );
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByText('Défaite')).toBeVisible();
    await expect(page.getByText('-1 vie')).not.toBeVisible();
    await expect(page.getByTestId('result-retry-button')).toBeVisible();

    await page.getByTestId('result-back-to-map-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('economy-lives-indicator')).toContainText('5/5');
  });

  test('4. Completing level 22 (end of Chapter 3) displays "Arène débloquée" once', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, { xp: 2310, lives: 5, arenaUnlockSeen: false });
    await page.goto('/#/adventure/play/level-22');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-next-level-button').click();

    await expect(page.getByTestId('arena-unlock-dialog')).toBeVisible();
    await expect(page.getByText('Arène débloquée !')).toBeVisible();

    await page.getByTestId('arena-unlock-confirm-button').click();
    await expect(page.getByTestId('arena-unlock-dialog')).not.toBeVisible();
    await expect(page).toHaveURL(/.*#\/arena/);

    const arenaTab = page.getByTestId('bottom-nav-arena');
    await expect(arenaTab.locator('svg[data-testid="LockOutlinedIcon"]')).not.toBeVisible();
  });

  test('5. Surrendering at level 6 requires confirmation', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { lives: 5 });
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');

    await page.getByRole('button', { name: 'Retour à la carte' }).click();

    await expect(page.getByTestId('abandon-dialog')).toBeVisible();
    await expect(page.getByText('Abandonner ? -1 vie')).toBeVisible();

    await page.getByTestId('abandon-cancel-button').click();
    await expect(page.getByTestId('abandon-dialog')).not.toBeVisible();
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-6/);

    await page.getByRole('button', { name: 'Retour à la carte' }).click();
    await expect(page.getByTestId('abandon-dialog')).toBeVisible();
    await page.getByTestId('abandon-confirm-button').click();

    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('economy-lives-indicator')).toContainText('4/5');
  });

  test('6. At 0 lives, level modal offers active "Jouer en Salon libre" CTA and navigates to /lounge', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {
      lives: 0,
      lastLifeLostTimestamp: Date.now(),
      completedLevels: {
        '1': { stars: 3, firstWinBonusAwarded: true },
        '2': { stars: 3, firstWinBonusAwarded: true },
        '3': { stars: 3, firstWinBonusAwarded: true },
        '4': { stars: 3, firstWinBonusAwarded: true },
        '5': { stars: 3, firstWinBonusAwarded: true },
      },
    });
    await page.goto('/#/');
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 5000 });

    await page.getByTestId('level-node-6').click();
    await expect(page.getByTestId('no-lives-container')).toBeVisible();
    await expect(page.getByText('Aucune vie disponible')).toBeVisible();

    const loungeBtn = page.getByTestId('free-lounge-button');
    await expect(loungeBtn).toBeEnabled();
    await expect(loungeBtn).toHaveText('Jouer en Salon libre');
    await expect(loungeBtn).not.toContainText('Bientôt');

    await loungeBtn.click();
    await expect(page).toHaveURL(/.*#\/lounge/);
  });
});
