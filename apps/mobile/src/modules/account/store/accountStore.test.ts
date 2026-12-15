// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { resetSessionPrompts } from '../../../shared/lib/sessionPromptArbiter.js';
import type { AccountPort } from '../services/accountPort.js';
import { useAccountStore } from './accountStore.js';

function createMockPort(overrides: Partial<AccountPort> = {}): AccountPort {
  return {
    getSession: vi.fn().mockResolvedValue(null),
    signInAnonymously: vi.fn().mockResolvedValue({
      userId: '11111111-1111-4111-8111-111111111111',
      isAnonymous: true,
      linkedProvider: null,
      email: null,
    }),
    linkGoogle: vi.fn().mockResolvedValue({ ok: true, redirected: false, session: null }),
    signInWithGoogle: vi.fn().mockResolvedValue({ ok: true, redirected: true, session: null }),
    signOut: vi.fn().mockResolvedValue(undefined),
    upsertPlayerProfile: vi.fn().mockResolvedValue(undefined),
    fetchCloudSave: vi.fn().mockResolvedValue(null),
    upsertCloudSave: vi.fn().mockResolvedValue('2026-12-16T00:00:00Z'),
    ...overrides,
  };
}

describe('accountStore', () => {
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

  it('signs in anonymously on bootstrap and uploads initial save', async () => {
    const port = createMockPort();
    await useAccountStore.getState().bootstrap(port);

    const state = useAccountStore.getState();
    expect(state.status).toBe('anonymous');
    expect(state.session?.userId).toBe('11111111-1111-4111-8111-111111111111');
    expect(port.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(port.upsertPlayerProfile).toHaveBeenCalledTimes(1);
    expect(port.upsertCloudSave).toHaveBeenCalledTimes(1);
  });

  it('signs out, clears local storage, and creates a new anonymous account', async () => {
    window.localStorage.setItem(
      'fourandsquare_economy_v1',
      JSON.stringify({ version: 3, data: {} }),
    );
    const port = createMockPort();
    await useAccountStore.getState().bootstrap(port);
    await useAccountStore.getState().signOutAndReset();

    expect(port.signOut).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem('fourandsquare_economy_v1')).toBeNull();
    expect(useAccountStore.getState().status).toBe('anonymous');
  });

  it('links Google and transitions shield state when non-redirected', async () => {
    const linkedSession = {
      userId: '11111111-1111-4111-8111-111111111111',
      isAnonymous: false,
      linkedProvider: 'google' as const,
      email: 'player@example.com',
    };
    const port = createMockPort({
      getSession: vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(linkedSession),
    });

    await useAccountStore.getState().bootstrap(port);
    const ok = await useAccountStore.getState().linkWithGoogle();
    expect(ok).toBe(true);
    expect(useAccountStore.getState().status).toBe('linked');
    expect(useAccountStore.getState().shieldJustLinked).toBe(true);
  });
});
