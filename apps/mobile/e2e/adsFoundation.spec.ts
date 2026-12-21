import { expect, test } from '@playwright/test';

interface AdsE2eWindow {
  __FAS_SKIP_STARTUP_SPLASH__?: boolean;
  __FAS_ADS_E2E__?: {
    consentStatus?: string;
    canRequestAds?: boolean;
    privacyOptionsRequired?: boolean;
    formShown?: boolean;
    calls?: Array<{ method: string; placement?: string }>;
  };
}

test('hides privacy and ads row in settings on web/PWA by default', async ({ page }) => {
  await page.addInitScript(() => {
    (window as AdsE2eWindow).__FAS_SKIP_STARTUP_SPLASH__ = true;
  });
  await page.goto('/#/settings');
  await expect(page.getByTestId('settings-sound-switch')).toBeVisible();
  await expect(page.getByTestId('settings-ads-privacy-section')).toHaveCount(0);
});

test('runs prepareConsent once at startup and opens privacy options from settings via FakeAdsAdapter', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const win = window as AdsE2eWindow;
    win.__FAS_SKIP_STARTUP_SPLASH__ = true;
    win.__FAS_ADS_E2E__ = {
      consentStatus: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown: false,
      calls: [],
    };
  });

  await page.goto('/#/settings');
  const section = page.getByTestId('settings-ads-privacy-section');
  await expect(section).toBeVisible();

  await expect
    .poll(async () => {
      return page.evaluate(() => {
        const calls = (window as AdsE2eWindow).__FAS_ADS_E2E__?.calls ?? [];
        return calls.filter((c) => c.method === 'prepareConsent').length;
      });
    })
    .toBe(1);

  await page.getByTestId('settings-ads-privacy-button').click();

  await expect
    .poll(async () => {
      return page.evaluate(() => {
        const calls = (window as AdsE2eWindow).__FAS_ADS_E2E__?.calls ?? [];
        return calls.filter((c) => c.method === 'showPrivacyOptions').length;
      });
    })
    .toBe(1);
});
