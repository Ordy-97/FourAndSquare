import { expect, type Page } from '@playwright/test';

export interface E2eFeedbackEntry {
  readonly clientId: string;
  readonly kind: string;
  readonly sentiment: string | null;
  readonly categories: readonly string[];
  readonly message: string | null;
  readonly context: {
    readonly levelId?: string;
    readonly screen: string;
    readonly consecutiveFailures?: number;
    readonly platform: string;
    readonly language: string;
    readonly theme: string;
  };
}

interface E2eWindow extends Window {
  __FAS_FEEDBACK_E2E_MODE__?: boolean;
  __FAS_FEEDBACK_E2E__?: {
    getEntries: () => readonly E2eFeedbackEntry[];
    clear: () => void;
  };
  __FAS_DEBUG__?: {
    triggerGameOver(isVictory: boolean, reason?: string): void;
  };
}

export function enableFeedbackE2eMode(): void {
  (window as unknown as E2eWindow).__FAS_FEEDBACK_E2E_MODE__ = true;
}

export async function triggerEndGame(page: Page, isVictory: boolean): Promise<void> {
  await page.waitForSelector('canvas');
  await page.evaluate((victory) => {
    (window as unknown as E2eWindow).__FAS_DEBUG__?.triggerGameOver(victory);
  }, isVictory);
  await expect(page.getByTestId('end-game-banner')).toBeVisible({ timeout: 5000 });
  await page.getByTestId('end-game-continue-btn').click();
}

export async function getFeedbackEntries(page: Page): Promise<readonly E2eFeedbackEntry[]> {
  return page.evaluate(() => {
    const win = window as unknown as E2eWindow;
    return win.__FAS_FEEDBACK_E2E__ ? win.__FAS_FEEDBACK_E2E__.getEntries() : [];
  });
}
