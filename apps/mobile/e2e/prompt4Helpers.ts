import { expect, type Page } from '@playwright/test';

export function seedShopClaimFreeStage(): void {
  if (sessionStorage.getItem('__p4_shop_seed__')) return;
  sessionStorage.setItem('__p4_shop_seed__', '1');
  for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;
    const parsed = JSON.parse(raw);
    parsed.data.shopIntroStage = 'claim_free';
    localStorage.setItem(k, JSON.stringify(parsed));
  }
}

export async function equipLockAndOpenLevel(page: Page, levelNum: number): Promise<void> {
  await page.goto('/#/');
  await page.waitForSelector(`[data-testid="level-node-${levelNum}"]`);
  await page.getByTestId(`level-node-${levelNum}`).click();
  await expect(page.getByTestId('objective-dialog')).toBeVisible();
  await page.getByTestId('level-modal-bonus-slot-0').click();
  await page.getByTestId('bonus-picker-option-lock').click();
  await page.getByTestId('start-level-button').click();
  await page.waitForURL(new RegExp(`.*adventure/play/level-${levelNum}`));
  await page.waitForSelector('canvas[data-testid="board-canvas"]');
}

export async function readLockInventory(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const { useEconomyStore } = await import('/src/modules/economy/index.js');
    return useEconomyStore.getState().bonusInventory.lock ?? 0;
  });
}
