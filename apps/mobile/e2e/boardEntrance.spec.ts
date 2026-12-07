import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  readonly playedSounds: ReadonlyArray<{ key: string; volume: number }>;
  restartEntrance?(): void;
  readonly isEntranceAnimating?: boolean;
}

test.describe('Board Entrance Animations E2E', () => {
  test('1. Tap during entrance (< 450ms) is ignored, tap after (> 450ms) is accepted', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(2, 2),
    );
    expect(pt).not.toBeNull();

    // Trigger entrance animation
    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.restartEntrance?.();
    });

    // Tap immediately during entrance animation (< 450ms)
    if (pt) await page.mouse.click(pt.x, pt.y);

    // Stone is NOT placed during animation
    const placedDuring = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.playedSounds,
    );
    expect(placedDuring.some((s) => s.key === 'place')).toBe(false);

    // Wait for entrance animation to finish (> 450ms) and state to settle
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__
                .isEntranceAnimating,
          ),
        { timeout: 2000 },
      )
      .toBe(false);

    // Tap again after entrance animation has ended
    const postPt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(2, 2),
    );
    if (postPt) await page.mouse.click(postPt.x, postPt.y);

    // Stone is now placed and place sound is registered
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const debug = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
          return debug.playedSounds.some((s) => s.key === 'place');
        });
      })
      .toBe(true);
  });

  test('2. prefers-reduced-motion: reduce skips entrance animation and accepts immediate tap', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    // No entrance animation on wrapper
    const wrapper = page.getByTestId('board-wrapper');
    const animAttr = await wrapper.getAttribute('data-entrance-animation');
    expect(animAttr).toBeNull();

    // Tap immediately
    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(2, 2),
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

  test('3. After animation, getBoundingClientRect is exact for each of the 6 animations', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const animations = ['zoom', 'bounce', 'swirl', 'pop', 'slideUp', 'flip'];
    for (const anim of animations) {
      const isExact = await page.evaluate(async (animName) => {
        const wrapper = document.querySelector('[data-testid="board-wrapper"]') as HTMLElement;
        const canvas = document.querySelector('canvas') as HTMLCanvasElement;
        if (!wrapper || !canvas) return false;

        const baseRect = canvas.getBoundingClientRect();
        wrapper.className = animName;
        await new Promise((r) => setTimeout(r, 500));

        const postRect = canvas.getBoundingClientRect();
        const diffX = Math.abs(postRect.left - baseRect.left);
        const diffY = Math.abs(postRect.top - baseRect.top);
        const diffW = Math.abs(postRect.width - baseRect.width);
        const diffH = Math.abs(postRect.height - baseRect.height);
        return diffX < 1 && diffY < 1 && diffW < 1 && diffH < 1;
      }, anim);

      expect(isExact, `BoundingClientRect exactness failed for ${anim}`).toBe(true);
    }
  });
});
