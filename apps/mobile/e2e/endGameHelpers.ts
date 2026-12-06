import type { Page } from '@playwright/test';

interface FasDebugGameOver {
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

export async function triggerDebugGameOver(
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
}
