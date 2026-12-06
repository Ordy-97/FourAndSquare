import { expect, type Page } from '@playwright/test';

interface FasDebugGameOver {
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

export async function clickEndGameContinue(page: Page, timeout = 6000): Promise<void> {
  const banner = page.getByTestId('end-game-banner');
  await expect(banner).toBeVisible({ timeout });
  await page.getByTestId('end-game-continue-btn').click();
}

export async function triggerGameOverAndContinue(
  page: Page,
  isVictory: boolean,
  reason?: string,
): Promise<void> {
  await page.evaluate(
    ({ victory, defeatReason }) => {
      (window as unknown as { __FAS_DEBUG__: FasDebugGameOver }).__FAS_DEBUG__.triggerGameOver(
        victory,
        defeatReason,
      );
    },
    { victory: isVictory, defeatReason: reason },
  );
  await clickEndGameContinue(page);
}
