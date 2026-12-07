import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../../shared/i18n/index.js';
import { ArenaHubView } from './components/ArenaHubView.js';
import type { ArenaPlayerProfile } from './model/index.js';
import { createInMemoryArenaTransport } from './services/inMemoryArenaAdapter.js';

const BASE_PROFILE: ArenaPlayerProfile = {
  id: 'p1',
  authUserId: null,
  pseudo: 'Alice',
  avatarSeed: 'astra',
  coins: 500,
  xp: 2600,
  rankPoints: 0,
  welcomeChestClaimed: true,
  isArenaUnlocked: true,
};

function renderHub(onUpdateProfile: (pseudo: string, avatarSeed: string) => Promise<void>) {
  return render(
    <ArenaHubView
      mode="friendly"
      isArenaUnlocked={true}
      profile={BASE_PROFILE}
      activeRoom={null}
      busy={false}
      isOnline={true}
      preview={null}
      errorCode={null}
      onCreateRoom={vi.fn().mockResolvedValue(undefined)}
      onLookupRoom={vi.fn().mockResolvedValue(null)}
      onJoinRoom={vi.fn().mockResolvedValue(undefined)}
      onClearPreview={vi.fn()}
      onResumeMatch={vi.fn()}
      onUpdateProfile={onUpdateProfile}
    />,
  );
}

describe('Arena online profile edit & inMemory syncWallet parity', () => {
  it('opens dialog prefilled, validates 2..20 pseudo, saves and shows toast', async () => {
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    renderHub(onUpdate);

    fireEvent.click(screen.getByTestId('arena-edit-pseudo-btn'));
    const input = screen.getByTestId('arena-edit-pseudo-input') as HTMLInputElement;
    expect(input.value).toBe('Alice');

    fireEvent.change(input, { target: { value: 'A' } });
    fireEvent.click(screen.getByTestId('arena-save-pseudo-btn'));
    expect(onUpdate).not.toHaveBeenCalled();
    expect(screen.getByTestId('arena-edit-profile-error')).toBeTruthy();

    fireEvent.change(input, { target: { value: 'SuperAlice' } });
    fireEvent.click(screen.getByTestId('arena-avatar-nova'));
    fireEvent.click(screen.getByTestId('arena-save-pseudo-btn'));

    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith('SuperAlice', 'nova'));
    await waitFor(() => expect(screen.getByTestId('arena-profile-updated-snackbar')).toBeTruthy());
  });

  it('displays server error when profile update fails', async () => {
    const onUpdate = vi.fn().mockRejectedValue(new Error('NETWORK_ERROR'));
    renderHub(onUpdate);

    fireEvent.click(screen.getByTestId('arena-edit-pseudo-btn'));
    fireEvent.change(screen.getByTestId('arena-edit-pseudo-input'), {
      target: { value: 'BobNew' },
    });
    fireEvent.click(screen.getByTestId('arena-save-pseudo-btn'));

    await waitFor(() =>
      expect(screen.getByTestId('arena-edit-profile-error').textContent).toContain('réseau'),
    );
  });

  it('syncWallet updates pseudo & avatarSeed and propagates to created rooms', async () => {
    const api = createInMemoryArenaTransport({
      clock: { now: () => 1_700_000_000_000 },
      random: { next: () => 0.42 },
    });
    const reg = await api.registerProfile({
      pseudo: 'Alice',
      avatarSeed: 'astra',
      localCoins: 100,
      localXp: 2600,
      arenaUnlocked: true,
    });

    const synced = await api.syncWallet({
      sessionToken: reg.sessionToken,
      localXp: 2600,
      arenaUnlocked: true,
      pseudo: 'SuperAlice',
      avatarSeed: 'nova',
    });
    expect(synced.player.pseudo).toBe('SuperAlice');
    expect(synced.player.avatarSeed).toBe('nova');

    const created = await api.createRoom(
      { stakeTier: 'friendly', gridSize: 5, turnSeconds: 15, targetScore: 3 },
      reg.sessionToken,
    );
    expect(created.room.hostPseudo).toBe('SuperAlice');
    expect(created.room.hostAvatar).toBe('nova');
  });
});
