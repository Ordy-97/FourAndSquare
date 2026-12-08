import { afterEach, describe, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';

const shareMock = vi.fn();

vi.mock('@capacitor/share', () => ({
  Share: {
    share: (...args: unknown[]) => shareMock(...args),
  },
}));

const { triggerFriendInvite } = await import('./inviteShare.js');

describe('inviteShare native Capacitor Share', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    shareMock.mockReset();
  });

  it('uses @capacitor/share when running natively', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    shareMock.mockResolvedValue({ activityType: 'test' });

    const res = await triggerFriendInvite({
      title: 'FourAndSquare',
      text: 'Rejoins-moi !',
      url: 'https://four-and-square.vercel.app/?src=invite',
    });

    expect(res).toEqual({ shared: true, channel: 'native_share' });
    expect(shareMock).toHaveBeenCalledWith({
      title: 'FourAndSquare',
      text: 'Rejoins-moi !',
      url: 'https://four-and-square.vercel.app/?src=invite',
    });
  });

  it('returns shared: false without fallback when Capacitor Share is canceled', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    shareMock.mockRejectedValue(new Error('Share canceled'));

    const res = await triggerFriendInvite({
      title: 'FourAndSquare',
      text: 'Rejoins-moi !',
      url: 'https://four-and-square.vercel.app/?src=invite',
    });

    expect(res).toEqual({ shared: false, channel: null });
  });
});
