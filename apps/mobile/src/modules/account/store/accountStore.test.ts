// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { resetSessionPrompts } from '../../../shared/lib/sessionPromptArbiter.js';
import type { AccountPort } from '../services/accountPort.js';
import { useAccountStore } from './accountStore.js';

function createMockPort(overrides: Partial<AccountPort> = {}): AccountPort {
  return {
    getSession: vi.fn().mockResolvedValue(null),
    signInAnonymously: vi.fn().mockResolvedValue(null),
    linkGoogle: vi.fn().mockResolvedValue({ ok: true, redirected: false, session: null }),
    signInWithGoogle: vi.fn().mockResolvedValue({ ok: true, redirected: true, session: null }),
    signOut: vi.fn().mockResolvedValue(undefined),
    upsertPlayerProfile: vi.fn().mockResolvedValue(undefined),
    fetchCloudSave: vi.fn().mockResolvedValue(null),
    upsertCloudSave: vi.fn().mockResolvedValue('2026-12-16T00:00:00Z'),
    ...overrides,
  };
}

describe('accountStore (Google-only mode)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetSessionPrompts();
    resetFeatureFlagOverrides();
    setFeatureFlagOverride('account', true);
    useAccountStore.setState({
      status: 'idle',
      session: null,
      conflict: null,
      activeReminder: null,
      shieldJustLinked: false,
      feedbackKey: null,
    });
  });

  it('stays signed out (idle) on bootstrap without calling signInAnonymously when disabled', async () => {
    const port = createMockPort();
    await useAccountStore.getState().bootstrap(port);

    const state = useAccountStore.getState();
    expect(state.status).toBe('idle');
    expect(state.session).toBeNull();
    expect(port.signInAnonymously).not.toHaveBeenCalled();
    expect(port.upsertPlayerProfile).not.toHaveBeenCalled();
  });

  it('uses signInWithGoogle directly when clicking Google connect without a session', async () => {
    const port = createMockPort();
    await useAccountStore.getState().bootstrap(port);

    const ok = await useAccountStore.getState().linkWithGoogle();
    expect(ok).toBe(true);
    expect(port.signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(port.linkGoogle).not.toHaveBeenCalled();
  });

  it('restores linked Google session on bootstrap, syncs save, and clears local storage on signOut', async () => {
    window.localStorage.setItem(
      'fourandsquare_economy_v1',
      JSON.stringify({ version: 3, data: {} }),
    );
    const linkedSession = {
      userId: '11111111-1111-4111-8111-111111111111',
      isAnonymous: false,
      linkedProvider: 'google' as const,
      email: 'player@example.com',
    };
    const port = createMockPort({
      getSession: vi.fn().mockResolvedValueOnce(linkedSession).mockResolvedValueOnce(null),
    });

    await useAccountStore.getState().bootstrap(port);
    expect(useAccountStore.getState().status).toBe('linked');
    expect(port.upsertPlayerProfile).toHaveBeenCalledTimes(1);
    expect(port.upsertCloudSave).toHaveBeenCalledTimes(1);

    await useAccountStore.getState().signOutAndReset();
    expect(port.signOut).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem('fourandsquare_economy_v1')).toBeNull();
    expect(useAccountStore.getState().status).toBe('idle');
  });
});
