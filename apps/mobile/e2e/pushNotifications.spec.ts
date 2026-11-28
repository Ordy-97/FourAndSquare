import { expect, test } from '@playwright/test';

function setupPostLevel1WithoutPushPrompt(): void {
  if (sessionStorage.getItem('__init_push_e2e__')) return;
  sessionStorage.setItem('__init_push_e2e__', '1');
  localStorage.clear();

  const eco = {
    xp: 10,
    coins: 100,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: { '1': { stars: 3, firstWinBonusAwarded: true } },
    winStreak: 3,
    arenaUnlockSeen: false,
  };
  const tut = { completedStepIds: [], seenIntroKeys: ['level1'], firstLaunchDone: true };
  const tour = {
    completedTourIds: ['level1-onboarding-v1'],
    skippedTourIds: [],
    completedStepIds: [],
  };

  for (const [k, v] of Object.entries({
    fourandsquare_economy_v1: { version: 2, data: eco },
    fas_tutorial_v1: { version: 1, data: tut },
    'fourandsquare:tour:v1': { version: 1, data: tour },
  })) {
    const s = JSON.stringify(v);
    localStorage.setItem(k, s);
    localStorage.setItem(`CapacitorStorage.${k}`, s);
  }
}

test.describe('Push Notifications & Retention Prompt E2E', () => {
  test('new player sees opt-in modal after level 1 and dismissal persists across reload', async ({
    page,
  }) => {
    test.slow();
    await page.addInitScript(() => {
      Object.defineProperty(window, 'Notification', {
        value: { permission: 'default', requestPermission: () => Promise.resolve('granted') },
        configurable: true,
        writable: true,
      });
    });
    await page.addInitScript(setupPostLevel1WithoutPushPrompt);

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const promptModal = page.getByTestId('push-notification-prompt-modal');
    await expect(promptModal).toBeVisible({ timeout: 5000 });
    await expect(promptModal).toContainText('17h00');

    await page.getByTestId('push-prompt-dismiss-btn').click();
    await expect(promptModal).not.toBeVisible();

    await page.reload();
    await page.waitForSelector('[data-testid="adventure-map"]');
    await page.waitForTimeout(1600);
    await expect(promptModal).not.toBeVisible();
  });

  test('Settings reminder hour selector, live preview, and Dev test panel work smoothly', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'Notification', {
        value: { permission: 'granted', requestPermission: () => Promise.resolve('granted') },
        configurable: true,
        writable: true,
      });
      const fakeReg = {
        pushManager: {
          getSubscription: () => Promise.resolve(null),
          subscribe: () => Promise.resolve(null),
        },
        showNotification: () => Promise.resolve(undefined),
      };
      Object.defineProperty(navigator, 'serviceWorker', {
        value: {
          ready: Promise.resolve(fakeReg),
          getRegistration: () => Promise.resolve(fakeReg),
          register: () => Promise.resolve(fakeReg),
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        },
        configurable: true,
      });
    });
    await page.addInitScript(setupPostLevel1WithoutPushPrompt);

    await page.goto('/#/settings');
    await page.waitForSelector('[data-testid="settings-notifications-section"]');

    await page.getByTestId('reminder-hour-19').click();
    await expect(page.getByTestId('settings-notifications-section')).toContainText('19h00');

    await page.getByTestId('dev-open-push-modal-btn').click();
    const promptModal = page.getByTestId('push-notification-prompt-modal');
    await expect(promptModal).toBeVisible();
    await expect(promptModal).toContainText('19h00');
    await page.getByTestId('push-prompt-dismiss-btn').click();
    await expect(promptModal).not.toBeVisible();

    await page.getByTestId('dev-test-push-btn').click();
    await expect(page.getByTestId('dev-push-feedback')).toBeVisible({ timeout: 5000 });
  });
});
