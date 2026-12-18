import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Lot 3 — Parcours de découverte E2E', () => {
  test('shows sanctuaryGhost on map, skips via Passer, then shows starSlots halo on Level 3 modal', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 1 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ discovery: true, motifs: true, sanctuaries: true }),
      );
    });

    await page.goto('/#/');
    const overlay = page.getByTestId('discovery-overlay');
    await expect(overlay).toBeVisible({ timeout: 8000 });
    await expect(overlay).toHaveAttribute('data-discovery-id', 'sanctuaryGhost');
    await expect(page.getByTestId('discovery-mascot')).toHaveAttribute('data-expression', 'lookAt');
    await expect(page.getByTestId('discovery-label')).not.toBeVisible();
    await expect(page.getByTestId('chapter-sanctuary-gauge-1')).not.toBeVisible();

    await page.getByTestId('discovery-skip-btn').click();
    await expect(overlay).not.toBeVisible();

    // Open Level 3 modal -> starSlots points with mascot & highlights empty slots
    await page.getByTestId('level-node-3').click();
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('discovery-star-slots-mascot')).toHaveAttribute(
      'data-expression',
      'point',
    );
    await expect(page.getByTestId('star-slot-motif')).toHaveAttribute(
      'data-discovery-halo',
      'true',
    );
  });

  test('plays firstStone discovery on map after earning 1 stone without tier build', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 4, stars: 2 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ discovery: true, motifs: true, sanctuaries: true }),
      );
      const seed = (key: string, data: unknown) => {
        const raw = JSON.stringify(data);
        window.localStorage.setItem(key, raw);
        window.localStorage.setItem(`CapacitorStorage.${key}`, raw);
      };
      seed('fourandsquare:discovery:v1', {
        version: 1,
        data: { seen: { sanctuaryGhost: 1 }, queue: [], meta: {} },
      });
      seed('fourandsquare:motifs:v1', {
        version: 1,
        data: {
          counts: {
            nested: 0,
            fork: 0,
            chain: 0,
            giant: 0,
            wall: 0,
            cool: 1,
            gold: 0,
            comeback: 0,
          },
          tier: { nested: 0, fork: 0, chain: 0, giant: 0, wall: 0, cool: 1, gold: 0, comeback: 0 },
          firstSeenAt: { cool: 1 },
          creditedAttemptIds: [],
        },
      });
    });

    // Level 3 already has 2 stars -> debug win adds 1 new star = +1 stone (< tier 1 cost 2)
    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);
    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
    await expect(page.getByTestId('result-stones-pill')).toContainText('+1 pierre');
    await page.getByTestId('result-next-level-button').click();
    await expect(page).toHaveURL(/.*#\//);

    const overlay = page.getByTestId('discovery-overlay');
    await expect(overlay).toBeVisible({ timeout: 8000 });
    await expect(overlay).toHaveAttribute('data-discovery-id', 'firstStone');
    await expect(page.getByTestId('discovery-label')).toHaveText('+1 pierre');
    await expect(page.getByTestId('discovery-mascot')).toHaveAttribute('data-expression', 'cheer');
    await expect(page.getByTestId('discovery-stone-fly')).toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('chapter-sanctuary-gauge-1')).toBeVisible({ timeout: 4000 });
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 5000 });
  });

  test('plays firstMotif stamp flight and double bounce on Carnet button before level modal', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 4, stars: 3 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ discovery: true, motifs: true, sanctuaries: true }),
      );
      const seed = (key: string, data: unknown) => {
        const raw = JSON.stringify(data);
        window.localStorage.setItem(key, raw);
        window.localStorage.setItem(`CapacitorStorage.${key}`, raw);
      };
      seed('fourandsquare:discovery:v1', {
        version: 1,
        data: { seen: { sanctuaryGhost: 1, firstStone: 1, firstTier: 1 }, queue: [], meta: {} },
      });
      seed('fourandsquare:sanctuary:v1', {
        version: 1,
        data: {
          progress: { 'chapter-1': { builtTiers: 1, stones: 0 } },
          reserve: 0,
          pendingBuilds: [],
          buildsWatched: 1,
          lastBuild: null,
          creditedAttemptIds: [],
        },
      });
    });

    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(400);
    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
    await page.getByTestId('result-next-level-button').click();
    await expect(page).toHaveURL(/.*#\//);

    const overlay = page.getByTestId('discovery-overlay');
    await expect(overlay).toBeVisible({ timeout: 8000 });
    await expect(overlay).toHaveAttribute('data-discovery-id', 'firstMotif');
    await expect(page.getByTestId('discovery-label')).toHaveText('Sang-froid');
    await expect(page.getByTestId('discovery-mascot')).toHaveAttribute('data-expression', 'cheer');
    await expect(page.getByTestId('discovery-motif-stamp')).toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('map-carnet-button')).toHaveAttribute(
      'data-discovery-bounce',
      'firstMotif',
    );
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 5000 });
  });
});
