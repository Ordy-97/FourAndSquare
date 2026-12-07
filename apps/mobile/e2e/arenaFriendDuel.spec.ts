import { expect, test } from '@playwright/test';
import { assertSelfPillFirst, initArenaE2eTab, playTurn, registerPlayer } from './arenaHelpers.js';

test.describe('Arena Friend Duel (2-player E2E)', () => {
  test('full 2-player staked duel: profile chest, code invite, board sync, chat, payout, and rematch', async ({
    context,
  }) => {
    test.slow();
    const channel = `arena-e2e-${Date.now()}-1`;
    const host = await context.newPage();
    const guest = await context.newPage();
    const pageErrors: string[] = [];
    host.on('pageerror', (e) => pageErrors.push(`host:${e.message}`));
    guest.on('pageerror', (e) => pageErrors.push(`guest:${e.message}`));

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);

    await host.goto('/#/arena');
    await guest.goto('/#/arena');
    await expect(guest.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 15000 });

    await registerPlayer(host, 'Alice', 'astra');
    await registerPlayer(guest, 'Bob', 'cobalt');

    // Both start with 200 + 400 welcome chest = 600 coins
    await expect(host.getByTestId('arena-profile-coins')).toContainText('600');
    await expect(guest.getByTestId('arena-profile-coins')).toContainText('600');

    // Host step 1: switch to Arène tab, configure 5x5 grid & 3 squares target, then step 2: Classic tier
    await host.getByTestId('online-tab-arena').click();
    await host.getByTestId('arena-grid-5').click();
    await host.getByTestId('arena-target-3').click();
    await host.getByTestId('arena-step-next-btn').click();
    await host.getByTestId('arena-tier-classic').click();
    await expect(host.getByTestId('arena-create-pot-chip')).toContainText('400');
    await host.getByTestId('arena-create-room-btn').click();

    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    const roomCode =
      (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';
    expect(roomCode).toHaveLength(4);

    await host.getByTestId('arena-copy-code-btn').click();
    await expect(host.getByTestId('arena-copy-code-btn')).toContainText('Code copié');

    // Guest looks up code and sees preview before locking stake
    await guest.getByTestId('arena-tab-join').click();
    await guest.getByTestId('arena-join-code-input').fill(roomCode);
    await guest.getByTestId('arena-lookup-btn').click();
    await expect(guest.getByTestId('arena-room-preview')).toBeVisible();
    await expect(guest.getByTestId('arena-room-preview')).toContainText('Alice');
    await expect(guest.getByTestId('arena-room-preview')).toContainText('400');
    await guest.getByTestId('arena-join-confirm-btn').click();

    // Both tabs auto-enter the synchronized Duel Ready screen first
    await expect(host).toHaveURL(new RegExp(`#/arena/play/${roomCode}`), { timeout: 10000 });
    await expect(guest).toHaveURL(new RegExp(`#/arena/play/${roomCode}`), { timeout: 10000 });
    await expect(host.getByTestId('arena-ready-duel-view')).toBeVisible();
    await expect(guest.getByTestId('arena-ready-duel-view')).toBeVisible();
    await expect(host.locator('canvas')).not.toBeVisible();

    await host.getByTestId('arena-ready-btn').click();
    await expect(guest.getByTestId('arena-ready-status-player1')).toContainText('Prêt');
    await guest.getByTestId('arena-ready-btn').click();

    await expect(host.locator('canvas')).toBeVisible({ timeout: 10000 });
    await expect(guest.locator('canvas')).toBeVisible({ timeout: 10000 });
    await assertSelfPillFirst(host, 'player1');
    await assertSelfPillFirst(guest, 'player2');

    // Floating chat button sits between player HUD and board canvas on the right
    const hudBox = await host.getByTestId('arena-player-pill-player2').boundingBox();
    const chatBtnBox = await host.getByTestId('arena-open-chat-btn').boundingBox();
    const canvasBox = await host.locator('canvas').boundingBox();
    expect(hudBox && chatBtnBox && canvasBox).toBeTruthy();
    if (hudBox && chatBtnBox && canvasBox) {
      expect(chatBtnBox.y).toBeGreaterThanOrEqual(hudBox.y + hudBox.height - 4);
      expect(chatBtnBox.y + chatBtnBox.height).toBeLessThanOrEqual(canvasBox.y + 4);
      expect(chatBtnBox.x).toBeGreaterThan(hudBox.x);
    }

    // Host sends quick chat -> visible in speech bubble on Guest screen
    await host.getByTestId('arena-open-chat-btn').click();
    await host.getByTestId('arena-chat-option-hello').click();
    await expect(host.getByTestId('arena-quick-chat-drawer')).not.toBeVisible();
    await expect(guest.getByTestId('arena-chat-bubble-player1')).toContainText('Bonjour');

    // Play a real 3-square sequence (host forms 3 squares on columns 0-1, rows 0-3)
    await playTurn(host, 'player1', 0, 0);
    await playTurn(guest, 'player2', 4, 4);

    await playTurn(host, 'player1', 1, 0);
    await playTurn(guest, 'player2', 3, 4);

    await playTurn(host, 'player1', 0, 1);
    await playTurn(guest, 'player2', 4, 3);

    // Host completes 1st square (0,0)-(1,1) -> gets bonus turn
    await playTurn(host, 'player1', 1, 1);
    await expect(host.getByTestId('arena-score-player1')).toHaveText('1');
    await expect(guest.getByTestId('arena-score-player1')).toHaveText('1');

    // Bonus turn: Host plays (0,2), then Guest (2,4), Host (1,2) -> 2nd square!
    await playTurn(host, 'player1', 0, 2);
    await playTurn(guest, 'player2', 2, 4);
    await playTurn(host, 'player1', 1, 2);
    await expect(host.getByTestId('arena-score-player1')).toHaveText('2');

    // Bonus turn: Host plays (0,3), then Guest (1,4), Host (1,3) -> 3rd square -> Target 3 reached!
    await playTurn(host, 'player1', 0, 3);
    await playTurn(guest, 'player2', 1, 4);
    await playTurn(host, 'player1', 1, 3);

    await expect(host.getByTestId('arena-result-dialog')).toBeVisible({ timeout: 10000 });
    await expect(guest.getByTestId('arena-result-dialog')).toBeVisible({ timeout: 10000 });
    await expect(host.getByTestId('arena-result-title')).toHaveText('Victoire !');
    await expect(host.getByTestId('arena-result-payout')).toContainText('+200');
    await expect(guest.getByTestId('arena-result-title')).toHaveText('Défaite');
    await expect(guest.getByTestId('arena-result-payout')).toContainText('-200');

    // Clicking "Relance ?" renders the chat bubble directly inside the open result modal
    await expect(guest.getByTestId('arena-chat-bubble-player1')).toBeHidden({ timeout: 5000 });
    await host.waitForTimeout(600);
    await host.getByTestId('arena-relance-chat-btn').click();
    await expect(guest.getByTestId('arena-result-chat-bubble-player1')).toBeVisible();
    await expect(guest.getByTestId('arena-result-chat-bubble-player1')).toContainText('Relance ?');

    // Instant rematch: both click Play again -> both transition to a new room code
    await host.getByTestId('arena-rematch-btn').click();
    await expect(guest.getByTestId('arena-rematch-btn')).toContainText('Adversaire prêt');
    await guest.getByTestId('arena-rematch-btn').click();

    await expect(host).not.toHaveURL(new RegExp(`#/arena/play/${roomCode}`), { timeout: 10000 });
    await expect(guest).not.toHaveURL(new RegExp(`#/arena/play/${roomCode}`), { timeout: 10000 });
    await expect(host).toHaveURL(/#\/arena\/play\/[A-Z2-9]{4}/);
    await expect(guest).toHaveURL(/#\/arena\/play\/[A-Z2-9]{4}/);
    await expect(host.getByTestId('arena-score-player1')).toHaveText('0');
    expect(pageErrors).toEqual([]);
  });

  test('cancel room refunds stake, and deep-link ?join=CODE + abandon transfers pot', async ({
    context,
  }) => {
    const channel = `arena-e2e-${Date.now()}-2`;
    const host = await context.newPage();
    const guest = await context.newPage();
    const pageErrors: string[] = [];
    host.on('pageerror', (e) => pageErrors.push(`host:${e.message}`));
    guest.on('pageerror', (e) => pageErrors.push(`guest:${e.message}`));

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);

    await host.goto('/#/arena');
    await registerPlayer(host, 'Chloe', 'nova');
    await expect(host.getByTestId('arena-profile-coins')).toContainText('600');

    // Create & cancel -> balance returns to 600
    await host.getByTestId('online-tab-arena').click();
    await host.getByTestId('arena-step-next-btn').click();
    await host.getByTestId('arena-tier-classic').click();
    await host.getByTestId('arena-create-room-btn').click();
    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    await host.getByTestId('arena-cancel-room-btn').click();
    await expect(host.getByTestId('arena-hub')).toBeVisible();
    await expect(host.getByTestId('arena-profile-coins')).toContainText('600');

    // Create new room and invite via ?join=CODE URL
    await host.getByTestId('arena-step-next-btn').click();
    await host.getByTestId('arena-tier-classic').click();
    await host.getByTestId('arena-create-room-btn').click();
    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';

    await guest.goto(`/#/arena?join=${code}`);
    await registerPlayer(guest, 'Lucas', 'lyra');
    await expect(guest.getByTestId('arena-room-preview')).toBeVisible({ timeout: 10000 });
    await guest.getByTestId('arena-join-confirm-btn').click();

    await expect(host).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await expect(guest).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await host.getByTestId('arena-ready-btn').click();
    await guest.getByTestId('arena-ready-btn').click();
    await expect(guest.locator('canvas')).toBeVisible({ timeout: 10000 });

    // Guest abandons -> Host wins pot
    await guest.getByTestId('arena-abandon-btn').click();
    await guest.getByTestId('arena-abandon-confirm-btn').click();

    await expect(host.getByTestId('arena-result-title')).toHaveText('Victoire !', {
      timeout: 10000,
    });
    await expect(host.getByTestId('arena-result-payout')).toContainText('+200');
    await expect(guest.getByTestId('arena-result-title')).toHaveText('Défaite');

    await host.getByTestId('arena-back-hub-btn').click();
    await expect(host.getByTestId('arena-profile-coins')).toContainText('800');
  });
});
