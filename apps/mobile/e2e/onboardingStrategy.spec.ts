import { expect, test } from '@playwright/test';
import { clickCell, readCell, type FasDebugApi } from './onboardingHelpers.js';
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

test.describe('ONB-1 Aimless Detection, Tactical Feedback & Visual Objective E2E', () => {
  test('5. Level 3: 3 consecutive aimless moves trigger immediate hint ring & coach bubble', async ({
    page,
  }) => {
    await page.addInitScript(seedRandom);
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 4, stars: 3 });
    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    for (let i = 0; i < 3; i += 1) {
      const aimless = await page.evaluate(() =>
        (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__.findAimlessMove(),
      );
      expect(aimless).not.toBeNull();
      if (aimless) await clickCell(page, aimless.row, aimless.col);
      await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'true', {
        timeout: 2000,
      });
      await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true', {
        timeout: 4000,
      });
    }

    await expect(page.getByTestId('board-canvas')).toHaveAttribute('data-hint-ring', 'true');
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.aimlessHint',
    );
  });

  test('6. Level 4 blocking move shows "Bloqué !" for human and never for AI', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 5, stars: 3 });
    await page.goto('/#/adventure/play/level-4');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    await clickCell(page, 1, 1);
    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toHaveAttribute('data-tactical-label', 'Bloqué !', { timeout: 1000 });

    const aiTactical = await page.evaluate(() =>
      (
        window as unknown as { __FAS_DEBUG__: FasDebugApi }
      ).__FAS_DEBUG__.triggeredAnimations.filter(
        (a) => a.controller === 'ai' && a.type === 'tactical_label',
      ),
    );
    expect(aiTactical).toHaveLength(0);
  });

  test('7. Visual objective fills square icon immediately after closing a square', async ({
    page,
  }) => {
    await page.addInitScript(seedRandom);
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 4, stars: 3 });
    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    await expect(page.getByTestId('objective-square-filled')).toHaveCount(0);
    await expect(page.getByTestId('objective-square-empty')).toHaveCount(2);

    const moves = [
      [1, 0],
      [2, 1],
      [2, 2],
      [1, 2],
      [2, 0],
      [3, 0],
      [3, 1],
      [4, 0],
    ] as const;
    for (const [r, c] of moves) {
      if ((await page.getByTestId('objective-square-filled').count()) >= 1) break;
      if ((await readCell(page, r, c)) !== 'empty') continue;
      await clickCell(page, r, c);
      if ((await page.getByTestId('objective-square-filled').count()) >= 1) break;
      await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'true', {
        timeout: 2000,
      });
      await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true', {
        timeout: 4000,
      });
    }

    await expect(page.getByTestId('objective-square-filled')).toHaveCount(1);
    await expect(page.getByTestId('objective-square-empty')).toHaveCount(1);
  });
});
