import { isValidRoomCode, normalizeRoomCode } from '@fourandsquare/game-core';
import { APP_BASE_URL } from '../config/index.js';

export const FRIENDLY_INVITE_BASE_URL = `${APP_BASE_URL}/`;
export const PENDING_INVITE_STORAGE_KEY = 'fas_pending_invite_room';

let memoryPendingRoom: string | null = null;

export interface ParsedInviteQuery {
  readonly roomCode: string | null;
  readonly src: string | null;
  readonly terrain?: string;
}

export function buildFriendlyInviteUrl(
  roomCode: string,
  baseUrl = FRIENDLY_INVITE_BASE_URL,
  terrainId?: string,
): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const code = normalizeRoomCode(roomCode);
  const terrainQ = terrainId ? `&terrain=${encodeURIComponent(terrainId)}` : '';
  return `${base}?src=invite_friendly&room=${encodeURIComponent(code)}${terrainQ}`;
}

export function parseInviteQueryParams(search: string): ParsedInviteQuery {
  const params = new URLSearchParams(search);
  const rawRoom = params.get('room');
  const normalized = rawRoom ? normalizeRoomCode(rawRoom) : '';
  const roomCode = isValidRoomCode(normalized) ? normalized : null;
  const rawSrc = params.get('src')?.trim() ?? '';
  const rawTerrain = params.get('terrain')?.trim() ?? '';
  return {
    roomCode,
    src: rawSrc.length > 0 ? rawSrc : null,
    ...(rawTerrain.length > 0 ? { terrain: rawTerrain } : {}),
  };
}

export function capturePendingInviteRoom(searchOverride?: string): string | null {
  if (typeof window === 'undefined' && searchOverride === undefined) return null;
  const search = searchOverride ?? window.location.search;
  const { roomCode } = parseInviteQueryParams(search);
  if (!roomCode) return null;

  memoryPendingRoom = roomCode;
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
    url.searchParams.delete('terrain');
    const clean = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', clean);
  }

  return roomCode;
}

export function getPendingInviteRoom(): string | null {
  if (typeof sessionStorage !== 'undefined') {
    try {
      const stored = normalizeRoomCode(sessionStorage.getItem(PENDING_INVITE_STORAGE_KEY) ?? '');
      if (isValidRoomCode(stored)) return stored;
    } catch {
      // Fallback to in-memory store
    }
  }
  return memoryPendingRoom && isValidRoomCode(memoryPendingRoom) ? memoryPendingRoom : null;
}

export function hasValidPendingInviteRoom(): boolean {
  return getPendingInviteRoom() !== null;
}

export function clearPendingInviteRoom(): void {
  memoryPendingRoom = null;
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(PENDING_INVITE_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}
