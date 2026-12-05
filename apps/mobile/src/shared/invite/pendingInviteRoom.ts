import { isValidRoomCode, normalizeRoomCode } from '@fourandsquare/game-core';

export const FRIENDLY_INVITE_BASE_URL = 'https://four-and-square.vercel.app/';
export const PENDING_INVITE_STORAGE_KEY = 'fas_pending_invite_room';

export interface ParsedInviteQuery {
  readonly roomCode: string | null;
  readonly src: string | null;
}

export function buildFriendlyInviteUrl(roomCode: string): string {
  const code = normalizeRoomCode(roomCode);
  return `${FRIENDLY_INVITE_BASE_URL}?src=invite_friendly&room=${encodeURIComponent(code)}`;
}

export function parseInviteQueryParams(search: string): ParsedInviteQuery {
  const params = new URLSearchParams(search);
  const rawRoom = params.get('room');
  const normalized = rawRoom ? normalizeRoomCode(rawRoom) : '';
  const roomCode = isValidRoomCode(normalized) ? normalized : null;
  const rawSrc = params.get('src')?.trim() ?? '';
  return {
    roomCode,
    src: rawSrc.length > 0 ? rawSrc : null,
  };
}

export function capturePendingInviteRoom(searchOverride?: string): string | null {
  if (typeof window === 'undefined' && searchOverride === undefined) return null;
  const search = searchOverride ?? window.location.search;
  const { roomCode } = parseInviteQueryParams(search);
  if (!roomCode) return null;

  try {
    sessionStorage.setItem(PENDING_INVITE_STORAGE_KEY, roomCode);
  } catch {
    // Ignore storage unavailability
  }

  if (
    searchOverride === undefined &&
    typeof window !== 'undefined' &&
    window.history?.replaceState
  ) {
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    const clean = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', clean);
  }

  return roomCode;
}

export function getPendingInviteRoom(): string | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const stored = normalizeRoomCode(sessionStorage.getItem(PENDING_INVITE_STORAGE_KEY) ?? '');
    return isValidRoomCode(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function hasValidPendingInviteRoom(): boolean {
  return getPendingInviteRoom() !== null;
}

export function clearPendingInviteRoom(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(PENDING_INVITE_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}
