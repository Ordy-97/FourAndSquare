// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { capturePendingInviteRoom, clearPendingInviteRoom } from '../../../shared/invite/index.js';
import { useFirstLaunchRedirect } from './useFirstLaunchRedirect.js';

const mockNavigate = vi.fn();

vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('../storage/tutorialStorage.js', () => ({
  loadTutorialData: vi.fn().mockResolvedValue({
    completedStepIds: [],
    seenIntroKeys: [],
    firstLaunchDone: false,
  }),
}));

describe('useFirstLaunchRedirect with friendly invite bypass', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearPendingInviteRoom();
  });

  it('redirects new player to /first-launch when no valid room invite exists', async () => {
    capturePendingInviteRoom('?src=invite_friendly&room=bad');
    renderHook(() => useFirstLaunchRedirect(true, {}));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/first-launch', { replace: true });
    });
  });

  it('bypasses /first-launch and redirects to /online?join=CODE&invite=1 when valid room exists', async () => {
    capturePendingInviteRoom('?src=invite_friendly&room=K7M9');
    const { result } = renderHook(() => useFirstLaunchRedirect(true, {}));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/online?join=K7M9&invite=1', { replace: true });
    });
    expect(mockNavigate).not.toHaveBeenCalledWith('/first-launch', expect.anything());
    expect(result.current).toBe(false);
  });
});
