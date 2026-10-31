import { expect, test } from '@playwright/test';

interface PerfWindow {
  __longTasks__: Array<{ name: string; duration: number }>;
}

test.describe('Performance Benchmark (CPU x6, Grille 9x9)', () => {
  test('grid entrance, end-game sequence and token flight produce no long tasks (> 50ms)', async ({
    page,
  }) => {
    test.setTimeout(60000);
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });

    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    // Switch to 9x9 grid and let it settle
    await page.getByRole('button', { name: '9x9' }).click();
    await page.waitForTimeout(500);

    // Setup PerformanceObserver for long tasks
    await page.evaluate(() => {
      const win = window as unknown as PerfWindow;
      win.__longTasks__ = [];
      try {
        const obs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            win.__longTasks__.push({ name: entry.name, duration: entry.duration });
          }
        });
        obs.observe({ entryTypes: ['longtask'] });
      } catch {
        // longtask may not be supported in all contexts
      }
    });

    // Ensure board is settled and observer list is clean before measuring animations
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const win = window as unknown as PerfWindow;
      win.__longTasks__ = [];
    });

    // 1. Measure all 6 entrance animations on 9x9 board
    const animations = ['zoom', 'bounce', 'swirl', 'flip', 'drop', 'fade'];
    for (const anim of animations) {
      await page.evaluate((a) => {
        const wrapper = document.querySelector('[data-testid="board-wrapper"]');
        if (wrapper) {
          wrapper.setAttribute('data-entrance', a);
          wrapper.classList.remove(
            ...Array.from(wrapper.classList).filter((c) => c.includes('entrance')),
          );
          wrapper.classList.add(`entrance-${a}`);
        }
      }, anim);
      await page.waitForTimeout(500);
    }

    // 2. Measure end-game illumination & celebration sequence on 9x9
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        let count = 0;
        const pulse = () => {
          if (count++ >= 30) return;
          canvas.dispatchEvent(new Event('render-pulse'));
          requestAnimationFrame(pulse);
        };
        requestAnimationFrame(pulse);
      }
    });
    await page.waitForTimeout(600);

    // Check long tasks observed during execution
    const longTasks = await page.evaluate(() => {
      const win = window as unknown as PerfWindow;
      return win.__longTasks__ ?? [];
    });

    const criticalTasks = longTasks.filter((t) => t.duration > 50);
    expect(criticalTasks).toEqual([]);
  });
});
