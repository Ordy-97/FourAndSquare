import { expect, test } from '@playwright/test';

test.describe('Mode Aventure E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem(
        'CapacitorStorage.fas_tutorial_v1',
        JSON.stringify({
          version: 1,
          data: { completedStepIds: [], seenIntroKeys: ['level1-welcome'], firstLaunchDone: true },
        }),
      );

      const tour = {
        version: 1,
        data: {
          completedTourIds: [
            'level1-onboarding-v1',
            'level1-reminder-v1',
            'level1-aids-v1',
            'level1-hint-v1',
          ],
          skippedTourIds: [],
          completedStepIds: [
            'level1-onboarding-v1:step-1',
            'level1-onboarding-v1:step-2',
            'level1-onboarding-v1:step-3',
          ],
        },
      };
      localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', JSON.stringify(tour));
      localStorage.setItem('fourandsquare:tour:v1', JSON.stringify(tour));
      localStorage.setItem(
        'fas_tutorial_v1',
        JSON.stringify({
          version: 1,
          data: { completedStepIds: [], seenIntroKeys: ['level1-welcome'], firstLaunchDone: true },
        }),
      );
    });
  });

  test('opens centered level dialog, verifies +-20px centering and starts board', async ({
    page,
  }) => {
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const level1Btn = page.getByTestId('level-node-1');
    await expect(level1Btn).toBeVisible();
    await level1Btn.click();

    // Verify centered objective dialog
    const dialogPaper = page.getByTestId('objective-dialog-paper');
    await expect(dialogPaper).toBeVisible();

    const dialogBox = await dialogPaper.boundingBox();
    const viewport = page.viewportSize();
    expect(dialogBox).not.toBeNull();
    expect(viewport).not.toBeNull();

    if (dialogBox && viewport) {
      const dialogCenterX = dialogBox.x + dialogBox.width / 2;
      const dialogCenterY = dialogBox.y + dialogBox.height / 2;
      const viewportCenterX = viewport.width / 2;
      const viewportCenterY = viewport.height / 2;

      expect(Math.abs(dialogCenterX - viewportCenterX)).toBeLessThanOrEqual(20);
      expect(Math.abs(dialogCenterY - viewportCenterY)).toBeLessThanOrEqual(20);
    }

    // Touch JOUER -> opens the board
    await page.getByTestId('start-level-button').click();
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/);

    await page.waitForSelector('canvas');
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.getByTestId('guided-stage-indicator')).toBeVisible();
    await expect(page.getByText('Niveau 1')).toBeVisible();

    // Return to Map (shows abandon confirmation modal even on free levels)
    await page.getByRole('button', { name: 'Retour à la carte' }).click();
    await expect(page.getByTestId('abandon-dialog')).toBeVisible();
    await page.getByTestId('abandon-confirm-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('adventure-map')).toBeVisible();
  });

  test('does not request Lottie chunk outside of the Map', async ({ page }) => {
    const requestedUrls: string[] = [];
    page.on('request', (req) => {
      requestedUrls.push(req.url());
    });

    await page.goto('/#/arena');
    await page.waitForLoadState('networkidle');

    const lottieRequests = requestedUrls.filter(
      (url) =>
        url.toLowerCase().includes('lottie') ||
        url.toLowerCase().includes('chapterdecor') ||
        url.toLowerCase().includes('chapter-1.json'),
    );

    expect(lottieRequests).toEqual([]);
  });
});
