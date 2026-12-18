import { ARENA_CODE_ALPHABET } from '@fourandsquare/game-core';

export const TRANSFERABLE_STORAGE_KEYS = [
  'fourandsquare_economy_v1',
  'fas_adventure_v1',
  'fourandsquare_adventure_stats_v1',
  'fas_tutorial_v1',
  'fourandsquare:tour:v1',
  'fourandsquare:settings:v1',
  'fourandsquare:salon:v1',
  'fourandsquare:feedback:v1',
  'fourandsquare_arena_v1',
  'fourandsquare:daily:v1',
  'fourandsquare:cosmetics:v1',
  'fourandsquare:motifs:v1',
  'fourandsquare:sanctuary:v1',
  'fourandsquare:discovery:v1',
  'fourandsquare:league:v1',
] as const;

export type TransferableStorageKey = (typeof TRANSFERABLE_STORAGE_KEYS)[number];

export const SAVE_TRANSFER_CONFIG = {
  formatVersion: 1 as const,
  codeLength: 6,
  ttlHours: 24,
  alphabet: ARENA_CODE_ALPHABET,
  maxPayloadBytes: 65536,
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  restoreQueryParam: 'restore',
  planBDismissedKey: 'fas_save_transfer_plan_b_dismissed',
  restoredEventName: 'fas:save-restored',
} as const;
