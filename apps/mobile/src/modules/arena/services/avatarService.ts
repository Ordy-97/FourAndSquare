import { createAvatar } from '@dicebear/core';
import * as thumbs from '@dicebear/thumbs';

export const ARENA_AVATAR_SEEDS = [
  'astra',
  'cobalt',
  'coral',
  'nova',
  'zenith',
  'kairo',
  'lyra',
  'orion',
] as const;

const avatarCache = new Map<string, string>();

export function getArenaAvatarDataUri(seed: string): string {
  const normalized = seed.trim() || ARENA_AVATAR_SEEDS[0];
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
