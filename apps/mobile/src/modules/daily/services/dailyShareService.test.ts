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

  it('formats FR and EN daily share messages and URL including hint suffix', () => {
    expect(buildDailyShareUrl()).toBe('https://fourandsquare.fr/?src=daily');
    expect(
      buildDailyShareText({ dateKey: '2026-12-28', stars: 3, moves: 4, attempts: 2, locale: 'fr' }),
    ).toBe('FourAndSquare · Défi du 28/12 · 3 étoiles en 4 coups (2 essais)');

    expect(
      buildDailyShareText({
        dateKey: '2026-12-28',
        stars: 1,
        moves: 4,
        attempts: 5,
        hintUsed: true,
        locale: 'fr',
      }),
    ).toBe('FourAndSquare · Défi du 28/12 · 1 étoile en 4 coups (5 essais) · coup de pouce');

    expect(
      buildDailyShareText({
        dateKey: '2026-12-28',
        stars: 1,
        moves: 1,
        attempts: 1,
        hintUsed: true,
        locale: 'en',
      }),
    ).toBe('FourAndSquare · Daily 12/28 · 1 star in 1 move (1 try) · hint used');
  });

  it('shares via triggerFriendInvite and tracks daily_shared with hint_used', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => undefined);
    const shareMock = vi.fn().mockResolvedValue(undefined);

    const res = await shareDailyChallengeResult(
      { dateKey: '2026-12-28', stars: 3, moves: 4, attempts: 2, locale: 'fr' },
      { share: shareMock },
    );

    expect(res).toEqual({ shared: true, channel: 'native_share' });
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'daily_shared',
      properties: {
        date: '2026-12-28',
        stars: 3,
        moves: 4,
        attempts: 2,
        hint_used: false,
        channel: 'native_share',
      },
    });
  });
});
