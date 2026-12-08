import { captureAcquisitionSource, isValidAcqSrc } from '../../services/acquisitionSource.js';
import { capturePendingInviteRoom, parseInviteQueryParams } from '../../shared/invite/index.js';
import { readRestoreCodeFromUrl } from '../../modules/save-transfer/index.js';

export interface ParsedIncomingAppUrl {
  readonly roomCode: string | null;
  readonly src: string | null;
  readonly restoreCode: string | null;
  readonly targetRoute: string | null;
  readonly search: string;
}

function resolveTargetRoute(
  roomCode: string | null,
  hash: string,
  src: string | null,
): string | null {
  if (roomCode) return `/online?join=${roomCode}&invite=1`;
  const hashPath = hash.startsWith('#') ? hash.slice(1) : '';
  if (hashPath.startsWith('/')) return hashPath;
  if (src === 'daily') return '/daily';
  return null;
}

export function parseIncomingAppUrl(rawUrl: string): ParsedIncomingAppUrl | null {
  try {
    const parsed = new URL(rawUrl);
    const { roomCode, src: rawSrc } = parseInviteQueryParams(parsed.search);
    const src = rawSrc && isValidAcqSrc(rawSrc) ? rawSrc : null;
    const restoreCode = readRestoreCodeFromUrl(parsed.search);
    const targetRoute = resolveTargetRoute(roomCode, parsed.hash, src);
    return {
      roomCode,
      src,
      restoreCode,
      targetRoute,
      search: parsed.search,
    };
  } catch {
    return null;
  }
}

export function applyIncomingAppUrl(rawUrl: string): ParsedIncomingAppUrl | null {
  const parsed = parseIncomingAppUrl(rawUrl);
  if (!parsed) return null;
  if (parsed.src) captureAcquisitionSource(parsed.search);
  if (parsed.roomCode) capturePendingInviteRoom(parsed.search);
  return parsed;
}
