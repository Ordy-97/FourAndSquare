import { expect, test } from '@playwright/test';
import { initArenaE2eTab, registerPlayer } from './arenaHelpers.js';

test.describe('Arena Optimistic Move & Broadcast Latency (E2E)', () => {
  test('host stone renders optimistically and broadcasts to guest before server confirms', async ({
    context,
  }) => {
    test.slow();
    const channel = `arena-opt-${Date.now()}`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);

    await host.goto('/#/arena');
    await guest.goto('/#/arena');
    await registerPlayer(host, 'Alice', 'astra');
    await registerPlayer(guest, 'Bob', 'cobalt');

    await host.getByTestId('online-tab-arena').click();
    await host.getByTestId('arena-grid-5').click();
    await host.getByTestId('arena-step-next-btn').click();
    await host.getByTestId('arena-tier-classic').click();
    await host.getByTestId('arena-create-room-btn').click();

    const roomCode =
      (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';
    await guest.getByTestId('arena-tab-join').click();
    await guest.getByTestId('arena-join-code-input').fill(roomCode);
    await guest.getByTestId('arena-lookup-btn').click();
    await guest.getByTestId('arena-join-confirm-btn').click();

    await host.getByTestId('arena-ready-btn').click();
    await guest.getByTestId('arena-ready-btn').click();
    await expect(host.locator('canvas')).toBeVisible({ timeout: 10000 });
    await expect(guest.locator('canvas')).toBeVisible({ timeout: 10000 });

    await host.evaluate(() => {
      (
        globalThis as { __FAS_ARENA_E2E_SUBMIT_DELAY_MS__?: number }
      ).__FAS_ARENA_E2E_SUBMIT_DELAY_MS__ = 1200;
    });

    const pt = await host.evaluate(() =>
      (
        window as unknown as {
          __FAS_DEBUG__: { pointToClient(c: number, r: number): { x: number; y: number } | null };
        }
      ).__FAS_DEBUG__.pointToClient(0, 0),
    );
    expect(pt).not.toBeNull();
    if (pt) await host.mouse.click(pt.x, pt.y);

    await expect(host.getByTestId('board-canvas')).toHaveAttribute('data-pending-points', '0,0', {
      timeout: 450,
    });
    await expect(guest.getByTestId('board-canvas')).toHaveAttribute('data-pending-points', '0,0', {
      timeout: 600,
    });

    await expect(host.getByTestId('arena-player-pill-player2')).toHaveAttribute(
      'data-active',
      'true',
      { timeout: 4000 },
    );
    await expect(host.getByTestId('board-canvas')).not.toHaveAttribute('data-pending-points');
    await expect(guest.getByTestId('board-canvas')).not.toHaveAttribute('data-pending-points');
  });
});
