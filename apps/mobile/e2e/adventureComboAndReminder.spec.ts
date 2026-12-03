import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
}

async function clickGridPoint(page: import('@playwright/test').Page, col: number, row: number) {
  const pt = await page.evaluate(
    (target) =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
        target.c,
        target.r,
      ),
    { c: col, r: row },
  );
  expect(pt).not.toBeNull();
  if (pt) await page.mouse.click(pt.x, pt.y);
  await page.waitForTimeout(200);
}

test.describe('Combo Indicator and Objective Reminder E2E', () => {
  test('1. Human combo x2 appears after consecutive squares then fades out', async ({ page }) => {
    await page.goto('/#/dev/board?vsAi=false');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(400);

    const moves = [
      { c: 1, r: 1 }, // P1
      { c: 3, r: 0 }, // P2
      { c: 0, r: 0 }, // P1
      { c: 3, r: 1 }, // P2
      { c: 1, r: 0 }, // P1
      { c: 3, r: 2 }, // P2
      { c: 2, r: 1 }, // P1
      { c: 3, r: 3 }, // P2
      { c: 1, r: 2 }, // P1
      { c: 0, r: 3 }, // P2
      { c: 0, r: 1 }, // P1 completes square 1 -> bonus turn!
      { c: 2, r: 2 }, // P1 completes square 2 -> Combo x2!
    ];

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      await clickGridPoint(page, m.c, m.r);
    }

    const canvas = page.locator('canvas[data-testid="board-canvas"]');
    await expect(canvas).toHaveAttribute('data-combo-indicator', 'Combo x2', { timeout: 1000 });

    // After ~800ms duration, combo indicator disappears
    await page.waitForTimeout(950);
    await expect(canvas).not.toHaveAttribute('data-combo-indicator', 'Combo x2');
  });

  test('2. AI moves never display combo indicator', async ({ page }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.getByRole('button', { name: "Contre l'IA" }).click();
    await page.waitForTimeout(300);

    // Human plays a move, AI responds
    await clickGridPoint(page, 0, 0);
    await expect(page.getByTestId('ai-thinking-chip')).toBeVisible();
    await expect(page.getByTestId('ai-thinking-chip')).not.toBeVisible({ timeout: 2500 });

    const canvas = page.locator('canvas[data-testid="board-canvas"]');
    await expect(canvas).not.toHaveAttribute('data-combo-indicator');
  });

  test('3. Objective reminder line shows progression and opens read-only dialog', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    const reminderLine = page.getByTestId('objective-reminder-line');
    await expect(reminderLine).toBeVisible();
    await expect(reminderLine).toHaveAttribute('data-objective-type', 'fat');
    await expect(reminderLine).toHaveAttribute('aria-label', /carrés/i);
    await expect(page.getByTestId('objective-squares-visual')).toBeVisible();

    // Tap opens read-only dialog
    await reminderLine.click();
    const dialog = page.getByTestId('objective-dialog');
    await expect(dialog).toBeVisible();
    const closeBtn = page.getByTestId('close-readonly-dialog-button');
    await expect(closeBtn).toBeVisible();
    await expect(page.getByTestId('start-level-button')).toHaveCount(0);

    await closeBtn.click();
    await expect(dialog).not.toBeVisible();
  });
});
