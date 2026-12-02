import { expect, test, type Page } from '@playwright/test';
import { mockStandaloneDisplayMode } from './saveTransferHelpers.js';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

interface CapturedAnalyticsRow {
  readonly event_name: string;
  readonly device_id?: string | null;
  readonly session_id?: string;
  readonly properties?: Record<string, unknown>;
}

async function interceptAnalytics(page: Page): Promise<CapturedAnalyticsRow[]> {
  const captured: CapturedAnalyticsRow[] = [];
  await page.route('**/rest/v1/analytics_events*', async (route) => {
    const raw = route.request().postDataJSON();
    const rows = Array.isArray(raw) ? raw : [raw];
    for (const row of rows) {
      if (row && typeof row === 'object') {
        captured.push(row as CapturedAnalyticsRow);
      }
    }
    await route.fulfill({ status: 201, contentType: 'application/json', body: '[]' });
  });
  return captured;
}

test.describe('Analytics Retention, Acquisition & Invite Friend E2E', () => {
  test('existing standalone PWA user gets device_id + standalone + single pwa_installed detected without any modal', async ({
    page,
  }) => {
    const captured = await interceptAnalytics(page);
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 3 });
    await page.addInitScript(mockStandaloneDisplayMode);

    await page.goto('/#/');
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('pwa-install-modal')).not.toBeVisible();
    await expect(page.getByTestId('pwa-install-dialog')).not.toBeVisible();

    await expect.poll(() => captured.length, { timeout: 5000 }).toBeGreaterThanOrEqual(2);

    const deviceId = await page.evaluate(() => localStorage.getItem('fas_push_device_id'));
    const trackedFlag = await page.evaluate(() =>
      localStorage.getItem('fas_pwa_installed_tracked'),
    );
    expect(deviceId).toBeTruthy();
    expect(trackedFlag).toBe('1');

    const detectedEvents = captured.filter((e) => e.event_name === 'pwa_installed');
    expect(detectedEvents).toHaveLength(1);
    expect(detectedEvents[0]?.device_id).toBe(deviceId);
    expect(detectedEvents[0]?.properties).toMatchObject({
      source: 'detected',
      display_mode: 'standalone',
    });

    // Reload: pwa_installed must NOT fire a second time
    await page.reload();
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(200);
    expect(captured.filter((e) => e.event_name === 'pwa_installed')).toHaveLength(1);
  });

  test('captures ?src=invite once without overwriting on later navigation', async ({ page }) => {
    const captured = await interceptAnalytics(page);
    await page.addInitScript(setupLocalStorage, {});

    await page.goto('/?src=invite#/');
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 5000 });
    await expect.poll(() => captured.length, { timeout: 5000 }).toBeGreaterThanOrEqual(1);

    expect(await page.evaluate(() => localStorage.getItem('fas_acq_src'))).toBe('invite');
    expect(captured[0]?.properties?.acq_src).toBe('invite');

    await page.goto('/?src=other#/settings');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paramètres');
    expect(await page.evaluate(() => localStorage.getItem('fas_acq_src'))).toBe('invite');
  });

  test('opt-out sends zero events and creates zero device_id', async ({ page }) => {
    const captured = await interceptAnalytics(page);
    await page.addInitScript(setupLocalStorage, {});
    await page.addInitScript(() => {
      localStorage.setItem('analytics_opt_out', '1');
    });

    await page.goto('/#/settings');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paramètres');
    await page.waitForTimeout(250);

    expect(captured).toHaveLength(0);
    expect(await page.evaluate(() => localStorage.getItem('fas_push_device_id'))).toBeNull();
  });

  test('Settings InviteFriendButton falls back to clipboard with snackbar and emits friend_invite_sent', async ({
    page,
  }) => {
    const captured = await interceptAnalytics(page);
    await page.addInitScript(setupLocalStorage, {});
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      window.open = () => null;
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.resolve() },
        configurable: true,
      });
    });

    await page.goto('/#/settings');
    const inviteBtn = page.getByTestId('settings-invite-friend-btn');
    await inviteBtn.scrollIntoViewIfNeeded();
    await inviteBtn.click();

    await expect(page.getByTestId('invite-copied-snackbar')).toBeVisible({ timeout: 5000 });
    await expect
      .poll(() => captured.find((e) => e.event_name === 'friend_invite_sent'), { timeout: 5000 })
      .toMatchObject({
        event_name: 'friend_invite_sent',
        properties: {
          channel: 'copy',
          context: 'settings',
        },
      });
  });
});
