import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  readonly audioContextState: string;
  readonly audioCurrentTime: number;
  readonly playedSounds: ReadonlyArray<{ key: string; volume: number }>;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
}

test.describe('Audio Pipeline E2E - Playback', () => {
  test('(c) after first tap on board, audio context is running and currentTime advances', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const beforeState = await page.evaluate(
      () =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.audioContextState,
    );
    expect(beforeState).toMatch(/uninitialized|suspended/);

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    expect(pt).not.toBeNull();
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect
      .poll(async () => {
        return page.evaluate(
          () =>
            (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__
              .audioContextState,
        );
      })
      .toBe('running');

    const t1 = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.audioCurrentTime,
    );
    await page.waitForTimeout(100);
    const t2 = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.audioCurrentTime,
    );
    expect(t2).toBeGreaterThan(t1);
  });

  test('(e) human stone placed adds "place" to played sounds journal', async ({ page }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(1, 1),
    );
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const debug = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
          return debug.playedSounds.some((s) => s.key === 'place');
        });
      })
      .toBe(true);
  });

  test('(f) with sound disabled in preferences, no sound is played', async ({ page }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const pt1 = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    if (pt1) await page.mouse.click(pt1.x, pt1.y);

    const soundSwitch = page.getByLabel(/son|sound/i);
    await soundSwitch.click();

    const countBefore = await page.evaluate(
      () =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds.length,
    );

    const pt2 = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(1, 0),
    );
    if (pt2) await page.mouse.click(pt2.x, pt2.y);
    await page.waitForTimeout(150);

    const countAfter = await page.evaluate(
      () =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds.length,
    );
    expect(countAfter).toBe(countBefore);
  });

  test('(g) on fresh app launch, the very first click on Level 1 triggers levelClick immediately', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="level-node-1"]');

    // Perform a single click on level 1
    await page.getByTestId('level-node-1').click();

    // Verify audio context immediately running on click 1
    const audioState = await page.evaluate(
      () =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.audioContextState,
    );
    expect(audioState).toBe('running');

    // Verify levelClick was recorded in playedSounds on click 1
    const playedSounds = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds,
    );
    const soundKeys = playedSounds.map((s) => s.key);
    expect(soundKeys).toContain('levelClick');
    expect(soundKeys).toContain('dialogOpen');
  });

  test('(h) placed stone triggers real unpaused web audio playback on Howl node', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    if (pt) await page.mouse.click(pt.x, pt.y);

    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const H = (
            window as unknown as {
              Howler: {
                state: string;
                _howls: Array<{ _src: string; _sounds: Array<{ _paused: boolean }> }>;
              };
            }
          ).Howler;
          const placeHowl = H?._howls?.find((h) =>
            typeof h._src === 'string'
              ? h._src.includes('place')
              : (h._src as string[] | undefined)?.[0]?.includes('place'),
          );
          const sound = placeHowl?._sounds?.[placeHowl._sounds.length - 1];
          return H?.state === 'running' && sound !== undefined && sound._paused === false;
        });
      })
      .toBe(true);
  });
});
