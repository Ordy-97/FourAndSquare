import { expect, test } from '@playwright/test';
import { getDailyPuzzleIndex, toUtcDateKey } from '@fourandsquare/game-core';
import { calculateLayout, pointToPixel } from '../src/modules/board/geometry/index.js';
import rawPool from '../src/modules/daily/data/dailyPuzzles.v2.json' with { type: 'json' };
import { assertNoHudOverlap, seedDailyAppStorage } from './helpers/dailySeed.js';

const DAY_MS = Date.UTC(2026, 11, 28, 15, 0, 0);

test.describe('Lot 4 — Défi du jour enrichi (dailyPlus) E2E', () => {
  test('awards daily stones once, updates sanctuary & lit flame with zero HUD overlap, and shows streak-saved freeze bubble', async ({
    page,
  }) => {
    await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: DAY_MS });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ sanctuaries: true, dailyPlus: true, rewards: false, ads: false }),
      );
      const sanctuaryRaw = JSON.stringify({
        version: 1,
        data: {
          progress: { 'chapter-1': { builtTiers: 0, stones: 1 } },
          reserve: 0,
          pendingBuilds: [],
          buildsWatched: 0,
          lastBuild: null,
          creditedAttemptIds: [],
        },
      });
      window.localStorage.setItem('fourandsquare:sanctuary:v1', sanctuaryRaw);
      window.localStorage.setItem('CapacitorStorage.fourandsquare:sanctuary:v1', sanctuaryRaw);
    });

    await page.goto('/#/daily');
    await expect(page.getByTestId('daily-challenge-screen')).toBeVisible({ timeout: 10000 });
    const ruleBtn = page.getByTestId('daily-rule-continue-btn');
    if (await ruleBtn.isVisible()) await ruleBtn.click();

    const idx = getDailyPuzzleIndex(toUtcDateKey(DAY_MS), rawPool.puzzles.length, rawPool.epochUtc);
    const puzzle = rawPool.puzzles[idx];
    expect(puzzle).toBeDefined();
    if (!puzzle) return;

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible();
    for (const pt of puzzle.sampleSolution) {
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      if (!box) return;
      const layout = calculateLayout(box.width, box.height, puzzle.nbRow, puzzle.nbCol);
      const px = pointToPixel(pt, layout);
      await page.mouse.click(box.x + px.x, box.y + px.y);
      await page.waitForTimeout(100);
    }

    const modal = page.getByTestId('daily-result-modal');
    await expect(modal).toBeVisible({ timeout: 5000 });
    await expect(modal.getByTestId('daily-stones-earned')).toContainText('+1 pierre');

    await modal.getByTestId('daily-back-to-map-btn').click();
    await expect(page.getByTestId('adventure-map')).toBeVisible();
    await expect(page.getByTestId('sanctuary-tier-sheet')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('build-continue-button').click();
    await expect(page.getByTestId('daily-card-flame-row')).toHaveAttribute(
      'data-flame-state',
      'lit',
      { timeout: 8000 },
    );

    const headerBtn = page.getByTestId('header-streak-button');
    await expect(headerBtn).toHaveAttribute('data-flame-state', 'lit');
    await expect(headerBtn).toHaveAttribute('data-streak', '1');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    await headerBtn.click();
    await expect(page.getByTestId('daily-streak-dropdown-page')).toBeVisible();
    await expect(page.getByTestId('streak-page-count')).toContainText('1 jour');
    await page.getByTestId('streak-page-collapse').click();
    await expect(page.getByTestId('daily-streak-dropdown-page')).toBeHidden();

    await assertNoHudOverlap(page.getByTestId('daily-challenge-map-card'), [
      page.getByTestId('map-sidebar'),
      page.getByTestId('floating-play-button'),
    ]);
  });

  test('consumes streak freeze and shows Série sauvée bubble on map open after 1 missed day', async ({
    page,
  }) => {
    // Use Tuesday 2026-12-29 so the frozen missed day (Monday 2026-12-28) sits at streak-day-0
    const tuesdayMs = Date.UTC(2026, 11, 29, 15, 0, 0);
    await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: tuesdayMs });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ dailyPlus: true, rewards: false, ads: false }),
      );
      const saved = {
        version: 3,
        data: {
          currentStreak: 7,
          bestStreak: 7,
          lastCompletedDate: '2026-12-27',
          freezes: 1,
          lastFreezeDate: null,
          claimedMilestones: [3, 7],
          seenFamilies: ['classicTight'],
          hasSeenCoachIntro: true,
          activeAttemptDate: null,
          activeAttemptCount: 0,
          history: {},
        },
      };
      const raw = JSON.stringify(saved);
      window.localStorage.setItem('fourandsquare:daily:v1', raw);
      window.localStorage.setItem('CapacitorStorage.fourandsquare:daily:v1', raw);
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');
    await expect(page.getByTestId('daily-streak-saved-bubble')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('daily-card-streak-count')).toHaveText('7');
    await expect(page.getByTestId('daily-challenge-map-card')).toHaveAttribute('data-freezes', '0');

    await page.getByTestId('header-streak-button').click();
    await expect(page.getByTestId('daily-streak-dropdown-page')).toBeVisible();
    await expect(page.getByTestId('streak-page-count')).toContainText('7 jours');
    await expect(page.getByTestId('streak-day-0')).toHaveAttribute('data-day-status', 'frozen');
  });
});
