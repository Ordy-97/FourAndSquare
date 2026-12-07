import { expect, test } from '@playwright/test';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Bottom Navigation and i18n Verification', () => {
  test('Bottom navigation bar navigates to all screens without {{...}} placeholders', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 15, stars: 3 });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    // 1. Check Map screen has no {{...}}
    await expect(page.locator('body')).not.toContainText('{{');

    // 2. Click En ligne tab
    const onlineTab = page.getByTestId('bottom-nav-arena');
    await expect(onlineTab).toBeVisible();
    await expect(onlineTab).toContainText('En ligne');
    await onlineTab.click();
    await expect(page).toHaveURL(/.*#\/online/);
    await expect(onlineTab).toHaveClass(/Mui-selected/);
    await expect(page.getByTestId('online-tab-friendly')).toBeVisible();
    await expect(page.getByTestId('online-tab-arena')).toContainText('Chapitre 4');
    await page.getByTestId('online-tab-arena').click();
    await expect(page.getByText(/Arène verrouillée/i)).toBeVisible();
    await expect(page.locator('body')).not.toContainText('{{');

    // 3. Click Partie libre tab
    const loungeTab = page.getByTestId('bottom-nav-lounge');
    await expect(loungeTab).toContainText('Partie libre');
    await loungeTab.click();
    await expect(page).toHaveURL(/.*#\/lounge/);
    await expect(loungeTab).toHaveClass(/Mui-selected/);
    await expect(page.getByRole('heading', { name: /Local|Salon/i })).toBeVisible();
    await expect(page.locator('body')).not.toContainText('{{');

    // 4. Verify Shop tab is visible and navigates to shop; Season remains masked
    const shopTab = page.getByTestId('bottom-nav-shop');
    await expect(shopTab).toBeVisible();
    await shopTab.click();
    await expect(page).toHaveURL(/.*#\/shop/);
    await expect(shopTab).toHaveClass(/Mui-selected/);
    await expect(page.getByTestId('shop-screen-locked')).toBeVisible();
    await expect(page.getByTestId('bottom-nav-season')).not.toBeVisible();

    // 5. Return to Map tab
    const mapTab = page.getByTestId('bottom-nav-map');
    await mapTab.click();
    await expect(page).toHaveURL(/.*#\/?$/);
    await expect(mapTab).toHaveClass(/Mui-selected/);
    await expect(page.getByTestId('adventure-map')).toBeVisible();

    // 6. Verify legacy route redirects keep working and activate correct tab
    await page.goto('/#/arena');
    await expect(page).toHaveURL(/.*#\/online/);
    await expect(onlineTab).toHaveClass(/Mui-selected/);
    await page.goto('/#/salon');
    await expect(page).toHaveURL(/.*#\/lounge/);
    await expect(loungeTab).toHaveClass(/Mui-selected/);
  });

  test('Objective dialogs display real values and never raw {{...}} or puzzle on duels', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 22, stars: 3 });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    // Open Level 1 objective dialog
    const level1Node = page.getByTestId('level-node-1');
    await level1Node.scrollIntoViewIfNeeded();
    await level1Node.click();

    const dialog = page.getByTestId('objective-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Niveau 1')).toBeVisible();
    await expect(dialog.getByText('Premier Carré')).toBeVisible();
    await expect(dialog).not.toContainText('{{');
    await page.getByTestId('close-dialog-button').click();
    await expect(dialog).not.toBeVisible();

    // Open Level 11 (chronoTurn maxSquares duel) objective dialog
    const level11Node = page.getByTestId('level-node-11');
    await level11Node.scrollIntoViewIfNeeded();
    await level11Node.click();

    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Niveau 11')).toBeVisible();
    await expect(dialog.getByText('Duel sous Pression')).toBeVisible();
    await expect(dialog.getByText('Plus de carrés · 10 s/tour')).toBeVisible();
    await expect(dialog).not.toContainText('0 carré');
    await expect(dialog).not.toContainText('{{');
    await page.getByTestId('close-dialog-button').click();
    await expect(dialog).not.toBeVisible();

    // Open Level 18 (handicap duel) objective dialog
    const level18Node = page.getByTestId('level-node-18');
    await level18Node.scrollIntoViewIfNeeded();
    await level18Node.click();

    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Niveau 18')).toBeVisible();
    // Must be maxSquares duel objective, not puzzle
    await expect(dialog.getByText('Plus de carrés')).toBeVisible();
    await expect(dialog).not.toContainText('puzzle');
    await expect(dialog).not.toContainText('{{');
    await page.getByTestId('close-dialog-button').click();
  });
});
