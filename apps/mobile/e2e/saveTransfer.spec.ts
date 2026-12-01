import { expect, test } from '@playwright/test';
import {
  installMockSaveTransferBackend,
  mockStandaloneDisplayMode,
} from './saveTransferHelpers.js';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

interface FasDebugWindow {
  triggerGameOver(isVictory: boolean): void;
}

test.describe('PWA Save Transfer E2E', () => {
  test('1 & 2. Level 1 victory in Browser A -> install guide code -> auto-restore via ?restore=CODE in Context B', async ({
    browser,
  }) => {
    const backend = installMockSaveTransferBackend();
    const ctxA = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxA);
    const pageA = await ctxA.newPage();
    await pageA.addInitScript(setupLocalStorage, {});

    await pageA.goto('/#/adventure/play/level-1');
    await pageA.waitForSelector('canvas');
    await pageA.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });
    await expect(pageA.getByTestId('result-dialog')).toBeVisible();
    await pageA.getByTestId('result-close-button').click();
    await expect(pageA).toHaveURL(/.*#\//);

    await pageA.getByTestId('pwa-install-banner-button').click();
    await expect(pageA.getByTestId('pwa-install-dialog')).toBeVisible();
    const code = (await pageA.getByTestId('install-transfer-code').textContent())?.trim() ?? '';
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    expect(pageA.url()).toContain(`restore=${code}`);

    const ctxB = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxB);
    const pageB = await ctxB.newPage();
    await pageB.goto(`/?restore=${code}#/`);

    await expect(pageB.getByTestId('save-transfer-toast')).toBeVisible({ timeout: 5000 });
    await expect(pageB).not.toHaveURL(/restore=/);
    await expect(pageB.getByTestId('adventure-map')).toBeVisible();
    await expect(pageB.getByTestId('economy-stars-indicator')).toContainText('3');
    await expect(pageB.getByTestId('economy-coins-indicator')).toContainText('100');

    await ctxA.close();
    await ctxB.close();
  });

  test('3. Standalone Context B without ?restore= recovers via Plan B card', async ({
    browser,
  }) => {
    const backend = installMockSaveTransferBackend();
    const ctxA = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxA);
    const pageA = await ctxA.newPage();
    await pageA.addInitScript(setupUnlockedLevels, { upToLevel: 4, stars: 3 });
    await pageA.goto('/#/settings');
    await pageA.getByTestId('settings-transfer-generate-btn').click();
    const codeText = (await pageA.getByTestId('settings-transfer-code-value').textContent()) ?? '';
    const match = codeText.match(/([A-Z2-9]{6})/);
    const code = match?.[1] ?? '';
    expect(code).toHaveLength(6);

    const ctxB = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxB);
    const pageB = await ctxB.newPage();
    await pageB.addInitScript(mockStandaloneDisplayMode);
    await pageB.goto('/#/');

    await expect(pageB.getByTestId('standalone-recovery-card')).toBeVisible({ timeout: 5000 });
    await pageB.getByTestId('standalone-recovery-open-btn').click();
    await expect(pageB.getByTestId('transfer-redeem-sheet')).toBeVisible();
    await pageB.getByTestId('transfer-redeem-input').fill(code);
    await pageB.getByTestId('transfer-redeem-submit').click();

    await expect(pageB.getByTestId('save-transfer-toast')).toBeVisible();
    await expect(pageB.getByTestId('economy-stars-indicator')).toContainText('9');
    await expect(pageB.getByTestId('economy-coins-indicator')).toContainText('1000');

    await ctxA.close();
    await ctxB.close();
  });

  test('4. Reused code fails cleanly and non-fresh save prompts explicit merge choice', async ({
    browser,
  }) => {
    const backend = installMockSaveTransferBackend();
    const ctxA = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxA);
    const pageA = await ctxA.newPage();
    await pageA.addInitScript(setupUnlockedLevels, { upToLevel: 6, stars: 3 });
    await pageA.goto('/#/settings');
    await pageA.getByTestId('settings-transfer-generate-btn').click();
    const code1 =
      (await pageA.getByTestId('settings-transfer-code-value').textContent())?.match(
        /([A-Z2-9]{6})/,
      )?.[1] ?? '';

    const ctxB = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await backend.attachToContext(ctxB);
    const pageB = await ctxB.newPage();
    await pageB.addInitScript(setupLocalStorage, {
      coins: 250,
      completedLevels: { '1': { stars: 1, firstWinBonusAwarded: true } },
    });
    await pageB.goto('/#/settings');

    await pageB.getByTestId('settings-transfer-redeem-btn').click();
    await pageB.getByTestId('transfer-redeem-input').fill(code1);
    await pageB.getByTestId('transfer-redeem-submit').click();

    await expect(pageB.getByTestId('save-merge-choice-sheet')).toBeVisible();
    await expect(pageB.getByTestId('save-merge-local-summary')).toContainText('250');
    await expect(pageB.getByTestId('save-merge-browser-summary')).toContainText('1000');
    await pageB.getByTestId('save-merge-use-browser-btn').click();
    await expect(pageB.getByTestId('economy-coins-indicator')).toContainText('1000');

    // Reusing the same consumed code must fail cleanly
    await pageB.getByTestId('settings-transfer-redeem-btn').click();
    await pageB.getByTestId('transfer-redeem-input').fill(code1);
    await pageB.getByTestId('transfer-redeem-submit').click();
    await expect(pageB.getByTestId('transfer-redeem-error')).toBeVisible();

    await ctxA.close();
    await ctxB.close();
  });
});
