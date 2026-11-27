import { expect, test } from '@playwright/test';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('Adventure R2 - Recette globale de bout en bout', () => {
  test('1. Boutique : achat de bonus et mise à jour du solde', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 200,
      lives: 5,
      shopUnlocked: true,
      bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 },
    });

    await page.goto('/#/shop');
    await page.waitForSelector('[data-testid="economy-coins-indicator"]');
    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('200');

    // Achat d'une loupe (40 pièces) avec confirmation inline en 2 clics
    const buyBtn = page.getByTestId('shop-buy-bonus_hint');
    await expect(buyBtn).toBeEnabled();
    await buyBtn.click();
    await expect(buyBtn).toContainText('Confirmer');
    await buyBtn.click();

    // Vérification déduction solde et inventaire
    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('160');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toContainText('1');
  });

  test('2. Équipement et barre de bonus en jeu', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 500,
      lives: 5,
      shopUnlocked: true,
      bonusInventory: { hint: 1, undo: 1, hourglass: 1, lock: 1, replay: 1 },
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="level-node-1"]');
    await page.getByTestId('level-node-1').click();

    // Équipement slot 0
    const slot0 = page.getByTestId('level-modal-bonus-slot-0');
    await expect(slot0).toBeVisible();
    await slot0.click();

    const pickerOption = page.getByTestId('bonus-picker-option-hint');
    await expect(pickerOption).toBeVisible();
    await pickerOption.click();

    // Lancer la partie
    await page.getByTestId('start-level-button').click();
    await page.waitForURL(/.*adventure\/play\/level-1/);

    // Barre de bonus visible en partie
    const bonusBar = page.getByTestId('in-game-bonus-bar');
    await expect(bonusBar).toBeVisible();
    const hintBtn = page.getByTestId('in-game-bonus-hint');
    await expect(hintBtn).toBeVisible();
    await hintBtn.click();
    await expect(hintBtn).toBeDisabled();
  });

  test('3. Un niveau par élément de jeu (doré, givre, marée, pierre commune)', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, 72);

    // Doré (Chapitre 3, Niveau 14)
    await page.goto('/#/adventure/play/level-14');
    await page.waitForSelector('canvas');
    expect(await page.locator('canvas').count()).toBeGreaterThan(0);

    // Givre (Chapitre 5, Niveau 34)
    await page.goto('/#/adventure/play/level-34');
    await page.waitForSelector('canvas');
    expect(await page.locator('canvas').count()).toBeGreaterThan(0);

    // Marée (Chapitre 6, Niveau 43)
    await page.goto('/#/adventure/play/level-43');
    await page.waitForSelector('canvas');
    expect(await page.locator('canvas').count()).toBeGreaterThan(0);

    // Pierre commune / neutre (Chapitre 7, Niveau 53)
    await page.goto('/#/adventure/play/level-53');
    await page.waitForSelector('canvas');
    expect(await page.locator('canvas').count()).toBeGreaterThan(0);
  });

  test('4. Fin d’Aventure : Victoire forcée en dev sur Boss 72 et séquence finale', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, 73);

    await page.goto('/#/adventure/play/level-72');
    await page.waitForSelector('canvas');

    // Déclencheur dev force-victory uniquement pour les tests
    await page.evaluate(() => {
      // @ts-expect-error dev debug helper
      window.__FAS_DEBUG__?.triggerGameOver?.(true);
    });

    const resultDialog = page.getByTestId('result-dialog');
    await expect(resultDialog).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('result-stars-row')).toBeVisible();
  });
});
