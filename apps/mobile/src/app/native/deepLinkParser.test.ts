// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { getStoredAcqSrc } from '../../services/acquisitionSource.js';
import { clearPendingInviteRoom, getPendingInviteRoom } from '../../shared/invite/index.js';
import { applyIncomingAppUrl, parseIncomingAppUrl } from './deepLinkParser.js';

describe('deepLinkParser', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearPendingInviteRoom();
  });

  it('parses friendly invite link with ?src= and ?room= and stores invite state', () => {
    const parsed = applyIncomingAppUrl('https://fourandsquare.fr/?src=invite_friendly&room=ab2c');
    expect(parsed).toEqual({
      roomCode: 'AB2C',
      src: 'invite_friendly',
      restoreCode: null,
      authCode: null,
      targetRoute: '/online?join=AB2C&invite=1',
      search: '?src=invite_friendly&room=ab2c',
    });
    expect(getPendingInviteRoom()).toBe('AB2C');
    expect(getStoredAcqSrc()).toBe('invite_friendly');
  });

  it('parses OAuth callback App Link with ?code=', () => {
    const parsed = parseIncomingAppUrl('https://fourandsquare.fr/auth/callback?code=pkce_123');
    expect(parsed?.targetRoute).toBe('/auth/callback');
    expect(parsed?.authCode).toBe('pkce_123');
  });

  it('parses save-transfer restore links', () => {
    const parsed = parseIncomingAppUrl('https://fourandsquare.fr/?restore=K7M2-QX9P');
    expect(parsed?.restoreCode).toBe('K7M2-QX9P');
    expect(parsed?.targetRoute).toBeNull();
  });

  it('parses hash routes and daily challenge links', () => {
    expect(
      parseIncomingAppUrl('https://fourandsquare.fr/?src=invite#/arena?join=WXYZ')?.targetRoute,
    ).toBe('/arena?join=WXYZ');

    expect(parseIncomingAppUrl('https://fourandsquare.fr/?src=daily')?.targetRoute).toBe('/daily');
  });

  it('returns null for invalid URLs', () => {
    expect(parseIncomingAppUrl('not a valid url')).toBeNull();
  });
});
