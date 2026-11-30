import { expect, type Page } from '@playwright/test';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
}

export function initArenaE2eTab(opts: {
  readonly channel: string;
  readonly seedCoins: number;
}): void {
  (globalThis as unknown as { __FAS_ARENA_E2E_CHANNEL__?: string }).__FAS_ARENA_E2E_CHANNEL__ =
    opts.channel;
  if (sessionStorage.getItem('__init_arena_done__')) return;
  sessionStorage.setItem('__init_arena_done__', '1');
  const completedLevels = Object.fromEntries(
    Array.from({ length: 22 }, (_, i) => [String(i + 1), { stars: 3 }]),
  );
  const eco = {
    xp: 2600,
    coins: opts.seedCoins,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels,
    winStreak: 0,
    arenaUnlockSeen: true,
  };
  const map: Record<string, unknown> = {
    fourandsquare_economy_v1: { version: 2, data: eco },
    fas_tutorial_v1: {
      version: 1,
      data: { completedStepIds: [], seenIntroKeys: [], firstLaunchDone: true },
    },
    'fourandsquare:tour:v1': {
      version: 1,
      data: {
        completedTourIds: ['level1-onboarding-v1'],
        skippedTourIds: [],
        completedStepIds: [],
      },
    },
    fas_push_prompt_v1: {
      dismissedPermanently: true,
      dismissCount: 2,
      lastPromptedAt: Date.now(),
      accepted: false,
      preferredHour: 17,
    },
  };
  for (const [k, v] of Object.entries(map)) {
    if (localStorage.getItem(k)) continue;
    const s = JSON.stringify(v);
    localStorage.setItem(k, s);
    localStorage.setItem(`CapacitorStorage.${k}`, s);
  }
}

export async function playTurn(
  page: Page,
  role: 'player1' | 'player2',
  col: number,
  row: number,
): Promise<void> {
  await expect(page.getByTestId(`arena-player-pill-${role}`)).toHaveAttribute(
    'data-active',
    'true',
    {
      timeout: 5000,
    },
  );
  const pt = await page.evaluate(
    ([c, r]) =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(c, r),
    [col, row] as const,
  );
  expect(pt).not.toBeNull();
  if (pt) await page.mouse.click(pt.x, pt.y);
}

export async function registerPlayer(
  page: Page,
  pseudo: string,
  avatarSeed: string,
): Promise<void> {
  await expect(page.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId('arena-welcome-chest-badge')).toContainText('400');
  await page.getByTestId('arena-pseudo-input').fill(pseudo);
  await page.getByTestId(`arena-avatar-${avatarSeed}`).click();
  await page.getByTestId('arena-register-btn').click();
  await expect(page.getByTestId('arena-hub')).toBeVisible({ timeout: 10000 });
}

export async function assertSelfPillFirst(
  page: Page,
  myRole: 'player1' | 'player2',
): Promise<void> {
  const oppRole = myRole === 'player1' ? 'player2' : 'player1';
  const myPill = page.getByTestId(`arena-player-pill-${myRole}`);
  const oppPill = page.getByTestId(`arena-player-pill-${oppRole}`);
  await expect(myPill).toContainText('Vous');
  const myBox = await myPill.boundingBox();
  const oppBox = await oppPill.boundingBox();
  expect(myBox).not.toBeNull();
  expect(oppBox).not.toBeNull();
  if (myBox && oppBox) expect(myBox.x).toBeLessThan(oppBox.x);
}
