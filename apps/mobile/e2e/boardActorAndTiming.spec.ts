import { expect, test } from '@playwright/test';

interface FasDebugWindow {
  readonly playedSounds: ReadonlyArray<{
    key: string;
    volume: number;
    controller?: 'human' | 'ai';
  }>;
  readonly vibrations: ReadonlyArray<{ type: string; style?: string; controller?: 'human' | 'ai' }>;
  readonly boardState: { readonly grid: { readonly cells: readonly (readonly string[])[] } } | null;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  clearLogs?(): void;
}

test.describe('Board Actor and Timing E2E', () => {
  test('(a) vs AI: human tap then AI plays in < 1.6s, without any vibration for AI', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    await page.getByRole('button', { name: "Contre l'IA" }).click();

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.clearLogs?.();
    });

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    expect(pt).not.toBeNull();
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect(page.getByTestId('ai-thinking-chip')).toBeVisible();

    const start = Date.now();
    await expect(page.getByTestId('ai-thinking-chip')).not.toBeVisible({ timeout: 2500 });
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(1600);

    await expect(page.getByTestId('turn-status-chip')).toContainText('Joueur 1');

    const vibrations = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.vibrations,
    );
    const aiVibrations = vibrations.filter((v) => v.controller === 'ai');
    expect(aiVibrations).toHaveLength(0);

    const humanVibrations = vibrations.filter((v) => v.controller === 'human');
    expect(humanVibrations.length).toBeGreaterThanOrEqual(1);

    const playedSounds = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds,
    );
    const aiSounds = playedSounds.filter((s) => s.controller === 'ai');
    expect(aiSounds).toHaveLength(0);
  });

  test('(b) 10s chrono: timer text changes after 2s and turn passes on expiry', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/#/dev/board?chrono=true&vsAi=false');
    await page.clock.runFor(3100);
    await page.waitForSelector('canvas');

    const timer = page.getByTestId('turn-timer');
    await expect(timer).toBeVisible();
    const initialText = await timer.textContent();
    expect(initialText).toContain('10');

    await page.clock.runFor(2000);
    const textAfter2s = await timer.textContent();
    expect(textAfter2s).not.toBe(initialText);
    expect(textAfter2s).toContain('8');

    await page.clock.runFor(8100);
    await expect(page.getByTestId('turn-status-chip')).toContainText('Joueur 2');
  });

  test('(c) scenario ?scenario=bonus: replay pill visible, canvas unmasked, immediate tap accepted', async ({
    page,
  }) => {
    await page.goto('/#/dev/board?scenario=bonus');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(1, 1),
    );
    expect(pt).not.toBeNull();
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect(page.getByTestId('replay-pill')).toBeVisible();

    const playedSounds = await page.evaluate(() => {
      const debug = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
      return debug.playedSounds.map((s) => s.key);
    });
    expect(playedSounds).toContain('square');
    expect(playedSounds).not.toContain('combo');

    const elementTag = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const el = document.elementFromPoint(cx, cy);
      return el?.tagName.toLowerCase();
    });
    expect(elementTag).toBe('canvas');

    const pt2 = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(2, 2),
    );
    expect(pt2).not.toBeNull();
    if (pt2) await page.mouse.click(pt2.x, pt2.y);

    const cellState = await page.evaluate(() => {
      const state = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__
        .boardState;
      return state?.grid.cells[2]?.[2];
    });
    expect(cellState).toBe('player1');
  });

  test('(d) 2-player game: replay pill appears on only one player card', async ({ page }) => {
    await page.goto('/#/dev/board?scenario=bonus');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(1, 1),
    );
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect(
      page.locator('[data-testid="player1-card"] [data-testid="replay-pill"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-testid="player2-card"] [data-testid="replay-pill"]'),
    ).toHaveCount(0);
  });
});
