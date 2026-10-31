import { expect, test } from '@playwright/test';

function setupFreshTourStorage() {
  try {
    localStorage.clear();
    const eco = {
      xp: 0,
      coins: 0,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: {},
      winStreak: 0,
      arenaUnlockSeen: false,
    };
    const tut = { completedStepIds: [], seenIntroKeys: [], firstLaunchDone: true };
    const tour = { completedTourIds: [], skippedTourIds: [], completedStepIds: [] };
    const e = JSON.stringify({ version: 1, data: eco });
    const t = JSON.stringify({ version: 1, data: tut });
    const tourJson = JSON.stringify({ version: 1, data: tour });
    localStorage.setItem('fourandsquare_economy_v1', e);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', e);
    localStorage.setItem('fas_tutorial_v1', t);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', t);
    localStorage.setItem('fourandsquare:tour:v1', tourJson);
    localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', tourJson);
  } catch (err) {
    console.error('setupFreshTourStorage error', err);
  }
}

test.describe('Product Tour walkthrough', () => {
  test('displays step 1 spotlight popover on Level 1 first launch and allows dismiss', async ({
    page,
  }) => {
    await page.addInitScript(setupFreshTourStorage);
    await page.goto('/#/adventure/play/level-1');

    // Step 1 target should be in DOM
    const step1El = page.locator('[data-tour="step-1"]');
    await expect(step1El).toBeVisible({ timeout: 5000 });

    // Driver.js popover should appear
    const popover = page.locator('.driver-popover');
    await expect(popover).toBeVisible({ timeout: 5000 });

    // Verify title and description
    const title = page.locator('.driver-popover-title');
    await expect(title).toContainText("Rappel d'objectif");

    // Verify progress text and navigation buttons
    const progress = page.locator('.driver-popover-progress-text');
    await expect(progress).toContainText('1 sur 3');

    const nextBtn = page.locator('.driver-popover-next-btn');
    await expect(nextBtn).toBeVisible();

    const closeBtn = page.locator('.driver-popover-close-btn');
    await expect(closeBtn).toBeVisible();

    // Dismiss tour by clicking close
    await closeBtn.click();
    await expect(popover).not.toBeVisible();

    // Verify localStorage has recorded skipped/completed
    const tourStorageRaw = await page.evaluate(
      () =>
        localStorage.getItem('CapacitorStorage.fourandsquare:tour:v1') ??
        localStorage.getItem('fourandsquare:tour:v1'),
    );
    expect(tourStorageRaw).toBeTruthy();
    expect(tourStorageRaw).toContain('level1-reminder-v1');

    // Wait for the hint ring to appear (1.5s idle on Level 1)
    const hintPopover = page.locator('.driver-popover');
    await expect(hintPopover).toBeVisible({ timeout: 6000 });
    const hintTitle = page.locator('.driver-popover-title');
    await expect(hintTitle).toContainText("Anneau d'aide");
    const hintProgress = page.locator('.driver-popover-progress-text');
    await expect(hintProgress).toContainText('3 sur 3');

    // Dismiss step 3
    const hintCloseBtn = page.locator('.driver-popover-close-btn');
    await hintCloseBtn.click();
    await expect(hintPopover).not.toBeVisible();
    await page.waitForTimeout(500);

    // Play 2 points to form an edge -> visual aids appear
    const edgePoints = [
      { r: 1, c: 1 },
      { r: 1, c: 2 },
    ];
    for (const { r, c } of edgePoints) {
      const pt = await page.evaluate(
        (target) => {
          const dbg = (
            window as unknown as {
              __FAS_DEBUG__: {
                pointToClient: (col: number, row: number) => { x: number; y: number } | null;
              };
            }
          ).__FAS_DEBUG__;
          return dbg ? dbg.pointToClient(target.c, target.r) : null;
        },
        { r, c },
      );
      if (pt) await page.mouse.click(pt.x, pt.y);
      await page.waitForTimeout(300);
    }

    // Visual aids popover (Step 2) should appear
    const aidsPopover = page.locator('.driver-popover');
    await expect(aidsPopover).toBeVisible({ timeout: 6000 });
    const aidsTitle = page.locator('.driver-popover-title');
    await expect(aidsTitle).toContainText('Aide visuelle');
    const aidsProgress = page.locator('.driver-popover-progress-text');
    await expect(aidsProgress).toContainText('2 sur 3');

    // Dismiss step 2
    const aidsCloseBtn = page.locator('.driver-popover-close-btn');
    await aidsCloseBtn.click();
    await expect(aidsPopover).not.toBeVisible();

    // Verify localStorage has recorded all completed tours
    const updatedStorageRaw = await page.evaluate(
      () =>
        localStorage.getItem('CapacitorStorage.fourandsquare:tour:v1') ??
        localStorage.getItem('fourandsquare:tour:v1'),
    );
    expect(updatedStorageRaw).toContain('level1-reminder-v1');
    expect(updatedStorageRaw).toContain('level1-hint-v1');
    expect(updatedStorageRaw).toContain('level1-aids-v1');

    // Reload page, tours must not reappear automatically
    await page.reload();
    await page.waitForTimeout(600);
    await expect(page.locator('.driver-popover')).not.toBeVisible();
  });
});
