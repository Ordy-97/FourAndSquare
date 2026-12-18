import { Share } from '@capacitor/share';
import { APP_BASE_URL } from '../config/index.js';
import { isNativePlatform } from '../platform/index.js';
import { buildFriendlyInviteUrl } from './pendingInviteRoom.js';

export const INVITE_BASE_URL = `${APP_BASE_URL}/?src=invite`;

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
  terrainId?: string,
): string {
  if (roomCode && context === 'friendly_lobby') {
    return buildFriendlyInviteUrl(roomCode, baseUrl, terrainId);
  }
  if (!roomCode) return INVITE_BASE_URL;
  const terrainQ = terrainId ? `&terrain=${encodeURIComponent(terrainId)}` : '';
  return `${INVITE_BASE_URL}#/arena?join=${roomCode}${terrainQ}`;
}

export function buildWhatsAppUrl(fullText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(fullText)}`;
}

function buildCapacitorShareFn(): (data: ShareData) => Promise<void> {
  return async (data: ShareData) => {
    await Share.share({
      title: data.title,
      text: data.text,
      url: data.url,
    });
  };
}

function isShareCanceledError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.name === 'AbortError') return true;
  const msg = err.message.toLowerCase();
  return msg.includes('cancel') || msg.includes('dismiss');
}

function resolveShareFn(): ((data: ShareData) => Promise<void>) | undefined {
  if (isNativePlatform()) return buildCapacitorShareFn();
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    return (d: ShareData) => navigator.share(d);
  }
  return undefined;
}

function resolveOpenWindowFn(): ((url: string) => unknown) | undefined {
  if (typeof window === 'undefined' || typeof window.open !== 'function') return undefined;
  return (u: string) => window.open(u, '_blank', 'noopener,noreferrer');
}

function resolveClipboardFn(): ((text: string) => Promise<void>) | undefined {
  if (typeof navigator === 'undefined' || typeof navigator.clipboard?.writeText !== 'function') {
    return undefined;
  }
  return (t: string) => navigator.clipboard.writeText(t);
}

function resolveShareEnv(override?: InviteShareEnv): InviteShareEnv {
  if (override) return override;
  return {
    share: resolveShareFn(),
    openWindow: resolveOpenWindowFn(),
    writeClipboard: resolveClipboardFn(),
  };
}

async function tryNativeShare(
  shareFn: (data: ShareData) => Promise<void>,
  payload: InvitePayload,
): Promise<'shared' | 'aborted' | 'unavailable'> {
  try {
    await shareFn({ title: payload.title, text: payload.text, url: payload.url });
    return 'shared';
  } catch (err: unknown) {
    if (isShareCanceledError(err)) return 'aborted';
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
