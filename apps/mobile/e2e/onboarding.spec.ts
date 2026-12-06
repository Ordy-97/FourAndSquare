import { expect, test } from '@playwright/test';
import { clickEndGameContinue } from './endGameHelpers.js';
import {
  clickCell,
  readCell,
  verifyGuidedLevel1Transitions,
  type FasDebugApi,
} from './onboardingHelpers.js';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('ONB-1 Onboarding & AI Visibility E2E', () => {
  test('1. Level 1: off-target tap shakes & pulses; 2 refusals show bubble; 3 stages win', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    const indicator = page.getByTestId('guided-stage-indicator');
    await expect(indicator).toHaveAttribute('data-stage-index', '0');

    const canvas = page.getByTestId('board-canvas');
    await clickCell(page, 0, 0);
    expect(await readCell(page, 0, 0)).toBe('empty');
    await expect(canvas).toHaveAttribute('data-pulsing-cells', '2,2');

    await clickCell(page, 0, 1);
    expect(await readCell(page, 0, 1)).toBe('empty');
    await expect(page.getByTestId('coach-strip')).toHaveAttribute(
      'data-coach-message',
      'adventure.tutorial.level1Step1',
    );

    // Stages 1 -> 2 -> 3 with celebratory feedback & next-step prompts
    await verifyGuidedLevel1Transitions(page);
    await clickEndGameContinue(page);
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Victoire !')).toBeVisible();
  });

  test('2. Level 1: impossible to win by tapping randomly outside allowedCells', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.waitForTimeout(500);

    const forbidden = [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 0],
      [1, 3],
      [2, 0],
      [2, 3],
      [3, 0],
      [3, 1],
      [3, 2],
      [3, 3],
    ];
    for (let i = 0; i < 16; i += 1) {
      const pair = forbidden[(i * 5 + 3) % forbidden.length];
      if (pair) await clickCell(page, pair[0] ?? 0, pair[1] ?? 0);
      await page.waitForTimeout(50);
    }

    const isOver = await page.evaluate(
      () =>
        (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__.boardState?.endResult
          .isGameOver,
    );
    expect(isOver).toBe(false);
    expect(await readCell(page, 0, 0)).toBe('empty');
    expect(await readCell(page, 2, 2)).toBe('empty');
  });

  test('3. Level 2: opponent intro shown first open only & active turn pill alternates', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 3 });
    await page.addInitScript(() => {
      if (sessionStorage.getItem('__cleared_seen_intro__')) return;
      sessionStorage.setItem('__cleared_seen_intro__', '1');
      for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.data.seenIntroKeys = [];
          localStorage.setItem(k, JSON.stringify(parsed));
        }
      }
    });
    await page.goto('/#/adventure/play/level-2');

    const introCard = page.getByTestId('opponent-intro-card');
    await expect(introCard).toBeVisible({ timeout: 4000 });
    await expect(introCard).toContainText('Toi contre Rouge');
    await introCard.click();
    await expect(introCard).not.toBeVisible();

    await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'false');

    await page.waitForTimeout(500);
    await clickCell(page, 4, 4);
    await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('turn-pill-p2')).toHaveAttribute('data-thinking', 'true');
    await expect(page.getByTestId('turn-pill-p1')).toHaveAttribute('data-active', 'true', {
      timeout: 3000,
    });

    await page.reload();
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await expect(page.getByTestId('opponent-intro-card')).not.toBeVisible();
  });

  test('4. AI move triggers 150ms pop animation with zero AI sound and zero AI vibration', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');
    await page.getByRole('button', { name: "Contre l'IA" }).click();
    await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__.clearLogs?.(),
    );

    await clickCell(page, 0, 0);
    await expect(page.getByTestId('ai-thinking-chip')).toBeVisible();
    await expect(page.getByTestId('ai-thinking-chip')).not.toBeVisible({ timeout: 2500 });

    const logs = await page.evaluate(() => {
      const d = (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__;
      return { anims: d.triggeredAnimations, sounds: d.playedSounds, vibs: d.vibrations };
    });
    expect(
      logs.anims.some(
        (a) => a.controller === 'ai' && a.type === 'point_placed' && a.durationMs === 150,
      ),
    ).toBe(true);
    expect(logs.sounds.filter((s) => s.controller === 'ai')).toHaveLength(0);
    expect(logs.vibs.filter((v) => v.controller === 'ai')).toHaveLength(0);
  });
});
