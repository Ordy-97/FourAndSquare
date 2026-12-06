import { expect, test } from '@playwright/test';
import { clickEndGameContinue, triggerGameOverAndContinue } from './endGameHelpers.js';
import { clickCell, readCell } from './onboardingHelpers.js';
import {
  equipLockAndOpenLevel,
  readLockInventory,
  seedShopClaimFreeStage,
} from './prompt4Helpers.js';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('Prompt 4 (RET1-P4) Game Feel E2E', () => {
  test('1. Victory & defeat stay in mandatory review banner with clear cues until Continuer', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 6, stars: 3 });
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');
    await page.evaluate(() => {
      // @ts-expect-error dev debug helper
      window.__FAS_DEBUG__?.triggerGameOver?.(true);
    });
    const banner = page.getByTestId('end-game-banner');
    await expect(banner).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('end-game-banner-reason')).toContainText('Objectif atteint');
    await expect(page.getByTestId('objective-complete-badge')).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page.getByTestId('result-dialog')).not.toBeVisible();
    await clickEndGameContinue(page);
    await expect(page.getByTestId('result-dialog')).toBeVisible();

    await page.getByTestId('result-replay-button').click();
    await page.waitForSelector('canvas');
    await page.evaluate(() => {
      // @ts-expect-error dev debug helper
      window.__FAS_DEBUG__?.triggerGameOver?.(false, 'movesExhausted');
    });
    await expect(banner).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('objective-reminder-line')).toHaveAttribute(
      'data-outcome',
      'defeat',
    );
    await expect(page.getByTestId('end-game-banner-reason')).toContainText('Plus de coups');
    await expect(page.getByTestId('result-dialog')).not.toBeVisible();
  });

  test('2. In-game reaction banner renders above board without clipping on nested square', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 5, stars: 3 });
    await page.goto('/#/adventure/play/level-5');
    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(500);

    await clickCell(page, 2, 2);

    const reaction = page.getByTestId('reaction-banner');
    await expect(reaction).toHaveAttribute('data-reaction-kind', /.+/, { timeout: 3000 });
    const reactionBox = await reaction.boundingBox();
    const canvasBox = await canvas.boundingBox();
    expect(reactionBox).not.toBeNull();
    expect(canvasBox).not.toBeNull();
    if (reactionBox && canvasBox) {
      expect(reactionBox.y + reactionBox.height).toBeLessThanOrEqual(canvasBox.y + 4);
    }
  });

  test('3. 1-tap Lock locks immediately without modal confirmation and 3s Undo refunds it', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 100,
      lives: 5,
      shopUnlocked: true,
      bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 1, replay: 0 },
    });
    await equipLockAndOpenLevel(page, 1);

    await page.getByTestId('in-game-bonus-lock').click();
    await expect(page.getByTestId('lock-confirmation-bar')).toBeVisible();
    await clickCell(page, 0, 0);

    await expect(page.getByTestId('lock-undo-snackbar')).toBeVisible({ timeout: 2000 });
    expect(await readCell(page, 0, 0)).not.toBe('empty');
    expect(await readLockInventory(page)).toBe(0);

    await page.getByTestId('lock-undo-btn').click();
    await expect(page.getByTestId('lock-undo-snackbar')).not.toBeVisible();
    expect(await readCell(page, 0, 0)).toBe('empty');
    expect(await readLockInventory(page)).toBe(1);
  });

  test('4. Shop unlock guide offers 0-coin Loupe and guides equipping it on next level', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, { coins: 120, shopUnlocked: true });
    await page.addInitScript(seedShopClaimFreeStage);
    await page.goto('/#/shop');

    await expect(page.getByTestId('shop-gift-guide')).toBeVisible();
    await expect(page.getByTestId('shop-gift-mascot')).toBeVisible();
    await page.getByTestId('shop-claim-free-bonus-btn').click();

    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('120');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toContainText('1');
    await page.getByTestId('shop-go-equip-btn').click();

    await expect(page).toHaveURL(/.*#\//);
    await page.getByTestId('level-node-1').click();
    await expect(page.getByTestId('level-modal-equip-guide')).toBeVisible();
  });

  test('5. 3-star online reminder is shown at most once per session', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 5, stars: 3 });
    await page.goto('/#/adventure/play/level-2');
    await page.waitForSelector('canvas');
    await triggerGameOverAndContinue(page, true);
    await expect(page.getByTestId('online-challenge-reminder')).toBeVisible();

    await page.getByTestId('result-replay-button').click();
    await page.waitForSelector('canvas');
    await triggerGameOverAndContinue(page, true);
    await expect(page.getByTestId('online-challenge-reminder')).not.toBeVisible();
  });

  test('6. ArenaUnlockModal displays milestone badge and mascot on Arena unlock', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, { xp: 2310, lives: 5, arenaUnlockSeen: false });
    await page.goto('/#/adventure/play/level-22');
    await page.waitForSelector('canvas');
    await triggerGameOverAndContinue(page, true);
    await page.getByTestId('result-next-level-button').click();

    await expect(page.getByTestId('arena-unlock-dialog')).toBeVisible();
    await expect(page.getByTestId('arena-unlock-mascot')).toBeVisible();
    await expect(page.getByTestId('arena-unlock-milestone-chip')).toBeVisible();
  });
});
