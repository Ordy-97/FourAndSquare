import type { SalonAiLevel, SalonLocalMode, SalonMatchType } from './types.js';

export const SALON_MATCH_TYPES: readonly SalonMatchType[] = Object.freeze(['local', 'ai']);

export const SALON_LOCAL_MODES: readonly SalonLocalMode[] = Object.freeze([
  'normal',
  'chronoTurn',
  'fat',
]);

export const SALON_AI_LEVELS: readonly SalonAiLevel[] = Object.freeze([
  'beginner',
  'easy',
  'moyen',
  'hard',
]);

export const SALON_CHRONO_OPTIONS: readonly number[] = Object.freeze([5, 10, 15, 20, 30]);

export const SALON_SCORE_OPTIONS: readonly (number | null)[] = Object.freeze([null, 3, 5, 8, 10]);

export const SALON_GRID_SIZE_OPTIONS: readonly number[] = Object.freeze([4, 5, 6, 7]);

export const DEFAULT_CHRONO_SECONDS = 10;
export const DEFAULT_GRID_SIZE = 5;
export const DEFAULT_FAT_TARGET = 3;
export const DEFAULT_PLAYER1_NAME = 'Joueur 1';
export const DEFAULT_PLAYER2_NAME = 'Joueur 2';
export const MAX_PLAYER_NAME_LENGTH = 16;
