import { buildFriendlyInviteUrl } from './pendingInviteRoom.js';

export const INVITE_BASE_URL = 'https://four-and-square.vercel.app/?src=invite';

export type InviteChannel = 'native_share' | 'whatsapp' | 'copy';
export type InviteContext = 'arena_lobby' | 'friendly_lobby' | 'settings';

export interface InvitePayload {
  readonly title: string;
  readonly text: string;
  readonly url: string;
}

export interface InviteShareEnv {
  readonly share?: (data: ShareData) => Promise<void>;
  readonly openWindow?: (url: string) => unknown;
  readonly writeClipboard?: (text: string) => Promise<void>;
}

export type InviteShareResult =
  | { readonly shared: true; readonly channel: InviteChannel }
  | { readonly shared: false; readonly channel: null };

export function buildInviteUrl(
  roomCode?: string,
  context?: InviteContext,
  baseUrl?: string,
): string {
  if (roomCode && context === 'friendly_lobby') {
    return buildFriendlyInviteUrl(roomCode, baseUrl);
  }
  return roomCode ? `${INVITE_BASE_URL}#/arena?join=${roomCode}` : INVITE_BASE_URL;
}

export function buildWhatsAppUrl(fullText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(fullText)}`;
}

function resolveShareEnv(override?: InviteShareEnv): InviteShareEnv {
  if (override) return override;
  const hasNav = typeof navigator !== 'undefined';
  const share =
    hasNav && typeof navigator.share === 'function'
      ? (d: ShareData) => navigator.share(d)
      : undefined;
  const openWindow =
    typeof window !== 'undefined' && typeof window.open === 'function'
      ? (u: string) => window.open(u, '_blank', 'noopener,noreferrer')
      : undefined;
  const writeClipboard =
    hasNav && navigator.clipboard && typeof navigator.clipboard.writeText === 'function'
      ? (t: string) => navigator.clipboard.writeText(t)
      : undefined;
  return { share, openWindow, writeClipboard };
}

async function tryNativeShare(
  shareFn: (data: ShareData) => Promise<void>,
  payload: InvitePayload,
): Promise<'shared' | 'aborted' | 'unavailable'> {
  try {
    await shareFn({ title: payload.title, text: payload.text, url: payload.url });
    return 'shared';
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') return 'aborted';
    return 'unavailable';
  }
}

export async function triggerFriendInvite(
  payload: InvitePayload,
  env?: InviteShareEnv,
): Promise<InviteShareResult> {
  const resolved = resolveShareEnv(env);
  if (resolved.share) {
    const status = await tryNativeShare(resolved.share, payload);
    if (status === 'shared') return { shared: true, channel: 'native_share' };
    if (status === 'aborted') return { shared: false, channel: null };
  }

  const fullText = `${payload.text} ${payload.url}`;
  if (resolved.openWindow) {
    try {
      const opened = resolved.openWindow(buildWhatsAppUrl(fullText));
      if (opened !== null && opened !== undefined) {
        return { shared: true, channel: 'whatsapp' };
      }
    } catch {
      // Fall through to clipboard fallback
    }
  }

  if (resolved.writeClipboard) {
    try {
      await resolved.writeClipboard(fullText);
      return { shared: true, channel: 'copy' };
    } catch {
      return { shared: false, channel: null };
    }
  }

  return { shared: false, channel: null };
}
