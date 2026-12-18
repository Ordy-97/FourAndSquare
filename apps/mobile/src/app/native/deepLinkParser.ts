import { captureAcquisitionSource, isValidAcqSrc } from '../../services/acquisitionSource.js';
import { capturePendingInviteRoom, parseInviteQueryParams } from '../../shared/invite/index.js';
import { readRestoreCodeFromUrl } from '../../modules/save-transfer/index.js';

export interface ParsedIncomingAppUrl {
  readonly roomCode: string | null;
  readonly src: string | null;
  readonly restoreCode: string | null;
  readonly authCode: string | null;
  readonly targetRoute: string | null;
  readonly search: string;
}

function resolveTargetRoute(params: {
  readonly roomCode: string | null;
  readonly pathname: string;
  readonly hash: string;
  readonly src: string | null;
}): string | null {
  if (params.roomCode) return `/online?join=${params.roomCode}&invite=1`;
  if (params.pathname === '/auth/callback') return '/auth/callback';
  const hashPath = params.hash.startsWith('#') ? params.hash.slice(1) : '';
  if (hashPath.startsWith('/')) return hashPath;
  if (params.src === 'daily') return '/daily';
  return null;
}

export function parseIncomingAppUrl(rawUrl: string): ParsedIncomingAppUrl | null {
  try {
    const parsed = new URL(rawUrl);
    const { roomCode, src: rawSrc } = parseInviteQueryParams(parsed.search);
    const src = rawSrc && isValidAcqSrc(rawSrc) ? rawSrc : null;
    const restoreCode = readRestoreCodeFromUrl(parsed.search);
    const rawAuthCode =
      parsed.pathname === '/auth/callback' ? parsed.searchParams.get('code')?.trim() : '';
    const authCode = rawAuthCode && rawAuthCode.length > 0 ? rawAuthCode : null;
    const targetRoute = resolveTargetRoute({
      roomCode,
      pathname: parsed.pathname,
      hash: parsed.hash,
      src,
    });
    return {
      roomCode,
      src,
      restoreCode,
      authCode,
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
