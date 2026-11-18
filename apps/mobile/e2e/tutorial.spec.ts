import { expect, test } from '@playwright/test';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
}

test.describe('Tutorial Gamifié E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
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
      const tourJson = JSON.stringify({ version: 1, data: tour });
      localStorage.setItem('fourandsquare:tour:v1', tourJson);
      localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', tourJson);
    });
  });

  test('(1) empty storage: app opens directly on level 1, ring appears after 4s, bubble after 8s, playing suggested points closes square', async ({
    page,
  }) => {
    // 1. Open app with empty storage
    await page.goto('/#/');

    const splash = page.getByTestId('first-launch-splash');
    await splash.waitFor({ state: 'visible', timeout: 5000 });
    await splash.click();

    const pwaDismiss = page.getByTestId('pwa-install-dismiss');
    await pwaDismiss.waitFor({ state: 'visible', timeout: 5000 });
    await pwaDismiss.click();

    // Should redirect directly to level-1
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/);
    await page.waitForSelector('canvas');

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible();

    // Initially: no hint ring
    await expect(canvas).not.toHaveAttribute('data-hint-ring', 'true');

    // After 1.5s idle: ring is visible
    await page.waitForTimeout(1700);
    await expect(canvas).toHaveAttribute('data-hint-ring', 'true');

    // After 3.5s total: bubble is visible in coach strip
    await page.waitForTimeout(2000);
    const coachStrip = page.getByTestId('coach-strip');
    await expect(coachStrip).toHaveAttribute('data-coach-message', 'adventure.tutorial.level1');
    await expect(page.getByText('Relie 4 points en carré')).toBeVisible();

    const tourCloseBtn = page.locator('.driver-popover-close-btn');
    if (await tourCloseBtn.isVisible()) {
      await tourCloseBtn.click();
    }

    // Play points to complete square (Level 1 is 4x4, build intent suggests square near center)
    const pointsToComplete = [
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 2, c: 2 },
      { r: 2, c: 1 },
    ];
    for (let i = 0; i < pointsToComplete.length; i++) {
      const { r, c } = pointsToComplete[i];
      const pt = await page.evaluate(
        (target) =>
          (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
            target.c,
            target.r,
          ),
        { r, c },
      );
      if (pt) await page.mouse.click(pt.x, pt.y);
      if (i < pointsToComplete.length - 1) {
        await page.waitForTimeout(300);
      }
    }

    // Step completion checkmark appears and ring disappears
    await expect(page.getByTestId('coach-checkmark')).toBeVisible({ timeout: 10000 });
    await expect(canvas).not.toHaveAttribute('data-hint-ring', 'true');
  });

  test('(2) level 4: hint ring points to the 4th corner to block', async ({ page }) => {
    // Set level 4 directly
    await page.goto('/#/adventure/play/level-4');
    await page.waitForSelector('canvas');

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible();

    // Wait for idle delay (1.5s) so hint ring appears
    await page.waitForTimeout(1700);
    await expect(canvas).toHaveAttribute('data-hint-ring', 'true');
    // Pre-list has player2 at (0,0), (0,1), (1,0). Blocking move is (1,1).
    await expect(canvas).toHaveAttribute('data-hint-point', '1,1');

    // Coach strip shows block message after 3.5s total
    await page.waitForTimeout(2000);
    await expect(page.getByText('Bloque son carré !')).toBeVisible();
  });

  test('(3) center of the board: document.elementFromPoint returns the canvas', async ({
    page,
  }) => {
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    const canvas = page.getByTestId('board-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    if (box) {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;

      const elementTag = await page.evaluate(
        ({ x, y }) => document.elementFromPoint(x, y)?.tagName.toLowerCase(),
        { x: cx, y: cy },
      );
      expect(elementTag).toBe('canvas');
    }
  });

  test('(4) visual aids are active for levels 1-5 and absent on level 6', async ({ page }) => {
    // Level 1: aids active
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');
    await expect(page.getByTestId('board-canvas')).toHaveAttribute('data-show-aids', 'true');

    // Level 6: aids absent, intro message displayed on first appearance
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');
    await expect(page.getByTestId('board-canvas')).toHaveAttribute('data-show-aids', 'false');
    await expect(page.getByText("Plus d'aide : à toi !")).toBeVisible();
  });
});
