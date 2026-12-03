import { getAvatarDataUri } from '../../../shared/ui/index.js';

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

export function getArenaAvatarDataUri(seed: string): string {
  const normalized = seed.trim() || ARENA_AVATAR_SEEDS[0];
  return getAvatarDataUri(normalized);
}
