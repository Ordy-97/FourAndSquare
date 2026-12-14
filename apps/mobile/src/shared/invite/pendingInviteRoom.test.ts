// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildFriendlyInviteUrl,
  capturePendingInviteRoom,
  clearPendingInviteRoom,
  getPendingInviteRoom,
  hasValidPendingInviteRoom,
  parseInviteQueryParams,
} from './pendingInviteRoom.js';

describe('pendingInviteRoom parsing and storage', () => {
  beforeEach(() => {
    clearPendingInviteRoom();
    vi.restoreAllMocks();
  });

  it('builds friendly invite URL with params strictly before #', () => {
    const url = buildFriendlyInviteUrl('ab2c');
    expect(url).toBe('https://fourandsquare.fr/?src=invite_friendly&room=AB2C');
    expect(url).not.toContain('#');

    expect(buildFriendlyInviteUrl('ab2c', 'http://localhost:5173')).toBe(
      'http://localhost:5173/?src=invite_friendly&room=AB2C',
    );
  });

  it('parses valid room and src while rejecting malformed room codes', () => {
    expect(parseInviteQueryParams('?src=invite_friendly&room=wxyz')).toEqual({
      roomCode: 'WXYZ',
      src: 'invite_friendly',
    });
    expect(parseInviteQueryParams('?src=invite_friendly&room=bad')).toEqual({
      roomCode: null,
      src: 'invite_friendly',
    });
    expect(parseInviteQueryParams('?room=0000')).toEqual({
      roomCode: null,
      src: null,
    });
    expect(parseInviteQueryParams('')).toEqual({
      roomCode: null,
      src: null,
    });
  });

  it('captures valid room into sessionStorage and ignores invalid codes', () => {
    expect(capturePendingInviteRoom('?src=invite_friendly&room=bad')).toBeNull();
    expect(hasValidPendingInviteRoom()).toBe(false);

    expect(capturePendingInviteRoom('?src=invite_friendly&room=k7m9')).toBe('K7M9');
    expect(hasValidPendingInviteRoom()).toBe(true);
    expect(getPendingInviteRoom()).toBe('K7M9');

    clearPendingInviteRoom();
    expect(hasValidPendingInviteRoom()).toBe(false);
    expect(getPendingInviteRoom()).toBeNull();
  });

  it('falls back to in-memory store when sessionStorage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(capturePendingInviteRoom('?src=invite_friendly&room=wxyz')).toBe('WXYZ');
    expect(getPendingInviteRoom()).toBe('WXYZ');
    clearPendingInviteRoom();
    expect(getPendingInviteRoom()).toBeNull();
  });
});
