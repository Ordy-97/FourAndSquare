import { expect, test } from '@playwright/test';

interface FasDebugWindow {
  readonly lastAiMove: { row: number; col: number } | null;
  readonly boardState: {
    readonly grid: {
      readonly cells: readonly (readonly string[])[];
    };
  } | null;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  clearLogs?(): void;
}

test.describe('Last AI Move Debug Journal and Visual Indicator E2E', () => {
  test('after AI turn, debug journal contains lastAiMove and it is cleared on next human move', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    // Activate vs AI mode
    await page.getByRole('button', { name: "Contre l'IA" }).click();

    // Human plays (0, 0)
    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    expect(pt).not.toBeNull();
    if (pt) await page.mouse.click(pt.x, pt.y);

    // AI thinks then finishes its move
    await expect(page.getByTestId('ai-thinking-chip')).toBeVisible();
    await expect(page.getByTestId('ai-thinking-chip')).not.toBeVisible({ timeout: 2500 });

    // Verify debug journal contains the last AI move
    const lastAiMove = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.lastAiMove,
    );
    expect(lastAiMove).not.toBeNull();
    expect(typeof lastAiMove?.row).toBe('number');
    expect(typeof lastAiMove?.col).toBe('number');

    if (!lastAiMove) throw new Error('lastAiMove is null');
    const move = lastAiMove;

    // Check that the grid actually has player2 on that cell
    const cellValue = await page.evaluate(
      (m) =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.boardState?.grid
          .cells[m.row]?.[m.col],
      move,
    );
    expect(cellValue).toBe('player2');

    // Human plays next move at a free cell (not the AI move) -> AI move marker is cleared
    const targetCell = move.row === 3 && move.col === 3 ? { r: 2, c: 2 } : { r: 3, c: 3 };
    const pt2 = await page.evaluate(
      (tc) =>
        (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
          tc.c,
          tc.r,
        ),
      targetCell,
    );
    expect(pt2).not.toBeNull();
    if (pt2) await page.mouse.click(pt2.x, pt2.y);

    const clearedAiMove = await page.evaluate(
      () => (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.lastAiMove,
    );
    expect(clearedAiMove).toBeNull();
  });
});
