import { beforeEach, describe, expect, it, vi } from 'vitest';
import { analyticsService } from '../../../services/analyticsService.js';
import {
  buildDailyShareText,
  buildDailyShareUrl,
  shareDailyChallengeResult,
} from './dailyShareService.js';

describe('dailyShareService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('formats FR and EN daily share messages and URL', () => {
    expect(buildDailyShareUrl()).toBe('https://four-and-square.vercel.app/?src=daily');
    expect(
      buildDailyShareText({
        dateKey: '2026-12-08',
        stars: 3,
        moves: 4,
        attempts: 2,
        locale: 'fr',
      }),
    ).toBe('FourAndSquare · Défi du 08/12 · 3 étoiles en 4 coups (2 essais)');

    expect(
      buildDailyShareText({
        dateKey: '2026-12-08',
        stars: 1,
        moves: 1,
        attempts: 1,
        locale: 'en',
      }),
    ).toBe('FourAndSquare · Daily 12/08 · 1 star in 1 move (1 try)');
  });

  it('shares via triggerFriendInvite and tracks daily_shared', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => undefined);
    const shareMock = vi.fn().mockResolvedValue(undefined);

    const res = await shareDailyChallengeResult(
      { dateKey: '2026-12-08', stars: 3, moves: 4, attempts: 2, locale: 'fr' },
      { share: shareMock },
    );

    expect(res).toEqual({ shared: true, channel: 'native_share' });
    expect(shareMock).toHaveBeenCalledWith({
      title: 'FourAndSquare',
      text: 'FourAndSquare · Défi du 08/12 · 3 étoiles en 4 coups (2 essais)',
      url: 'https://four-and-square.vercel.app/?src=daily',
    });
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'daily_shared',
      properties: {
        date: '2026-12-08',
        stars: 3,
        moves: 4,
        attempts: 2,
        channel: 'native_share',
      },
    });
  });
});
