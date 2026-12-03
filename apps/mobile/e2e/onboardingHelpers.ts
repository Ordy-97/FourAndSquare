import { expect, type Page } from '@playwright/test';

export interface FasDebugApi {
  readonly boardState: {
    readonly activePlayer: 'player1' | 'player2';
    readonly endResult: { readonly isGameOver: boolean; readonly isVictory?: boolean };
    readonly grid: { readonly cells: readonly (readonly string[])[] };
  } | null;
  readonly playedSounds: ReadonlyArray<{ key: string; controller?: 'human' | 'ai' }>;
  readonly vibrations: ReadonlyArray<{ type: string; controller?: 'human' | 'ai' }>;
  readonly triggeredAnimations: ReadonlyArray<{
    type: string;
    controller?: 'human' | 'ai';
    durationMs: number;
    labelType?: string;
  }>;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  findAimlessMove(): { row: number; col: number } | null;
  clearLogs?(): void;
}

export async function clickCell(page: Page, row: number, col: number): Promise<void> {
  const pt = await page.evaluate(
    (t) =>
      (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__.pointToClient(t.c, t.r),
    { r: row, c: col },
  );
  expect(pt).not.toBeNull();
  if (pt) await page.mouse.click(pt.x, pt.y);
}

export async function completeGuidedLevel1(page: Page, stepDelayMs = 450): Promise<void> {
  await clickCell(page, 2, 2);
  await page.waitForTimeout(stepDelayMs);

  await clickCell(page, 2, 1);
  await page.waitForTimeout(150);
  await clickCell(page, 2, 2);
  await page.waitForTimeout(stepDelayMs);

  const stage3Moves = [
    { r: 1, c: 1 },
    { r: 1, c: 2 },
    { r: 2, c: 2 },
    { r: 2, c: 1 },
  ];
  for (const m of stage3Moves) {
    await clickCell(page, m.r, m.c);
    await page.waitForTimeout(150);
  }
}

export async function readCell(page: Page, row: number, col: number): Promise<string | undefined> {
  return page.evaluate(
    (t) =>
      (window as unknown as { __FAS_DEBUG__: FasDebugApi }).__FAS_DEBUG__.boardState?.grid.cells[
        t.r
      ]?.[t.c],
    { r: row, c: col },
  );
}
