import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { supabase } from '../../../services/supabaseClient.js';
import { supabaseAccountAdapter } from './supabaseAccountAdapter.js';

vi.mock('@capacitor/browser', () => ({
  Browser: {
    open: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('supabaseAccountAdapter OAuth Custom Tab vs Web', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses skipBrowserRedirect=true and opens Browser Custom Tab on native Android', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    const linkSpy = vi.spyOn(supabase.auth, 'linkIdentity').mockResolvedValue({
      data: { url: 'https://accounts.google.com/o/oauth2/auth', provider: 'google' },
      error: null,
    } as never);

    const res = await supabaseAccountAdapter.linkGoogle('https://fourandsquare.fr/auth/callback');
    expect(res).toEqual({ ok: true, redirected: true, session: null });
    expect(linkSpy).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://fourandsquare.fr/auth/callback', skipBrowserRedirect: true },
    });
    expect(Browser.open).toHaveBeenCalledWith({
      url: 'https://accounts.google.com/o/oauth2/auth',
      presentationStyle: 'popover',
    });
  });

  it('keeps default browser redirect on Web without calling Browser.open', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    const oauthSpy = vi.spyOn(supabase.auth, 'signInWithOAuth').mockResolvedValue({
      data: { url: 'https://accounts.google.com/o/oauth2/auth', provider: 'google' },
      error: null,
    } as never);

    const res = await supabaseAccountAdapter.signInWithGoogle(
      'https://fourandsquare.fr/auth/callback',
    );
    expect(res).toEqual({ ok: true, redirected: true, session: null });
    expect(oauthSpy).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://fourandsquare.fr/auth/callback', skipBrowserRedirect: false },
    });
    expect(Browser.open).not.toHaveBeenCalled();
  });
});
