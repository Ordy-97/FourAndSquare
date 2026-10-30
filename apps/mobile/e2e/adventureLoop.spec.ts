import { expect, test } from '@playwright/test';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

function setupLocalStorage() {
  return (ecoOverrides: Record<string, unknown>) => {
    localStorage.clear();
    const eco = {
      version: 1,
      data: {
        xp: 0,
        coins: 0,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels: {},
        winStreak: 0,
        arenaUnlockSeen: false,
        ...ecoOverrides,
      },
    };
    const tut = {
      version: 1,
      data: { completedStepIds: [], seenIntroKeys: [], firstLaunchDone: true },
    };
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', JSON.stringify(eco));
    localStorage.setItem('fourandsquare_economy_v1', JSON.stringify(eco));
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', JSON.stringify(tut));
    localStorage.setItem('fas_tutorial_v1', JSON.stringify(tut));
  };
}

test.describe('Adventure Loop E2E', () => {
  test('1. Winning level 1 updates XP, coins, and stars in top bar', async ({ page }) => {
    await page.addInitScript(setupLocalStorage(), {});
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
    await page.addInitScript(setupLocalStorage(), { lives: 5 });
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
    await page.addInitScript(setupLocalStorage(), { lives: 5 });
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

  test('4. With 200 XP, completing level 6 displays "Arène débloquée" once', async ({ page }) => {
    await page.addInitScript(setupLocalStorage(), { xp: 200, lives: 5, arenaUnlockSeen: false });
    await page.goto('/#/adventure/play/level-6');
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
    await expect(page).toHaveURL(/.*#\//);

    // Lock on Arena tab is gone
    const arenaTab = page.locator('button[value="/arena"]');
    await expect(arenaTab.locator('svg[data-testid="LockOutlinedIcon"]')).not.toBeVisible();
  });

  test('5. Surrendering at level 6 requires confirmation', async ({ page }) => {
    await page.addInitScript(setupLocalStorage(), { lives: 5 });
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
});
