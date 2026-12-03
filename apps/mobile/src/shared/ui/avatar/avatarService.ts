import { createAvatar } from '@dicebear/core';
import * as thumbs from '@dicebear/thumbs';

const avatarCache = new Map<string, string>();

export function getAvatarDataUri(seed: string): string {
  const normalized = seed.trim() || 'astra';
  const cached = avatarCache.get(normalized);
  if (cached) return cached;

  const svg = createAvatar(thumbs, {
    seed: normalized,
    radius: 50,
    size: 96,
  }).toString();

  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  avatarCache.set(normalized, uri);
  return uri;
}
