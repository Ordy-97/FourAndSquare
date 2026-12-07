import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  readonly playedSounds: ReadonlyArray<{ key: string; volume: number }>;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

interface FasSequenceDebug {
  getState(): {
    phase: string;
    displayedXp: number;
    displayedCoins: number;
    displayedStars: number;
    topBarCoins: number;
    topBarStars: number;
  };
  skip(): void;
  reset(): void;
}

test.describe('End-Game Sequence (P8c) E2E', () => {
  test('1. Winning level 1 reveals stars sequentially, tap skips, Continuer moves pawn', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.clock.install();
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');
    await page.clock.runFor(500);

    const clickAt = async (r: number, c: number) => {
      const pt = await page.evaluate(
        (t) =>
          (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
            t.c,
            t.r,
          ),
        { r, c },
      );
      if (pt) await page.mouse.click(pt.x, pt.y);
    };

    await clickAt(2, 2);
    await page.clock.runFor(950);

    await clickAt(2, 1);
    await page.clock.runFor(150);
    await clickAt(2, 2);
    await page.clock.runFor(950);

    for (const { r, c } of [
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 2, c: 2 },
      { r: 2, c: 1 },
    ]) {
      await clickAt(r, c);
      await page.clock.runFor(150);
    }

    // Illumination phase (2600ms on victory) must NOT be skipped by the synthetic canvas click
    await page.clock.runFor(500);
    await expect(page.getByTestId('result-dialog')).not.toBeVisible();
    await expect(page.getByTestId('end-game-banner')).toBeVisible();
    await expect(page.getByTestId('board-canvas')).toHaveAttribute(
      'data-reaction-kind',
      'victory_objective',
    );

    await page.clock.runFor(1300);
    await expect(page.getByTestId('result-dialog')).not.toBeVisible();

    await page.clock.runFor(900);
    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByText('Victoire !')).toBeVisible();
    const nextBtn = page.getByTestId('result-next-level-button');
    await expect(nextBtn).toBeEnabled();

    // Star 1 revealed at starInitialDelayMs (1500ms)
    await page.clock.runFor(1550);
    let debug = await page.evaluate(() =>
      (
        window as unknown as { __FAS_SEQUENCE_DEBUG__?: FasSequenceDebug }
      ).__FAS_SEQUENCE_DEBUG__?.getState(),
    );
    expect(debug?.displayedStars).toBeGreaterThanOrEqual(1);

    // Tap skips to final celebration state
    await page.getByTestId('result-dialog').click({ position: { x: 20, y: 20 } });
    await page.clock.runFor(50);
    debug = await page.evaluate(() =>
      (
        window as unknown as { __FAS_SEQUENCE_DEBUG__?: FasSequenceDebug }
      ).__FAS_SEQUENCE_DEBUG__?.getState(),
    );
    expect(debug?.displayedStars).toBe(3);
    expect(debug?.displayedXp).toBe(10);
    expect(debug?.displayedCoins).toBe(100);

    // Next Level -> return to map -> pawn moves -> objective opens
    await nextBtn.click();
    await page.clock.runFor(1500);

    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('economy-xp-indicator')).toContainText('10 XP');
    await expect(page.getByTestId('economy-coins-indicator')).toContainText('100');
    await expect(page.getByTestId('economy-stars-indicator')).toContainText('3');
    await expect(page.getByTestId('player-pawn')).toBeVisible();
    await expect(page.getByTestId('level-node-2')).toBeVisible();

    await page.clock.runFor(500);
    await expect(page.getByTestId('objective-dialog')).toBeVisible();
    await expect(page.getByTestId('objective-dialog').getByText('Niveau 2')).toBeVisible();
  });

  test('2. reducedMotion: "reduce" makes all transitions immediate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Victoire !')).toBeVisible();
    await expect(page.getByTestId('result-xp-chip')).toContainText('+10 XP');
    await expect(page.getByTestId('result-coins-pill')).toContainText('+100');

    await page.getByTestId('result-next-level-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('economy-xp-indicator')).toContainText('10 XP');
    await expect(page.getByTestId('objective-dialog')).toBeVisible();
  });

  test('3. Defeat displays sober dialog and plays only "lose" sound', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { lives: 5 });
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');

    await triggerDebugGameOver(page, false, 'opponentWon');

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Défaite')).toBeVisible();
    await expect(page.getByTestId('result-stars-row')).not.toBeVisible();
    await expect(page.getByTestId('result-xp-chip')).not.toBeVisible();
    await expect(page.getByTestId('result-coins-pill')).not.toBeVisible();

    const playedSounds = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds,
    );
    const soundKeys = playedSounds.map((s) => s.key);
    expect(soundKeys).toContain('lose');
    expect(soundKeys).not.toContain('win');
    expect(soundKeys).not.toContain('combo');
  });
});
