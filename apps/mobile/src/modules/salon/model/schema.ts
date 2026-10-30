import { z } from 'zod';
import {
  DEFAULT_CHRONO_SECONDS,
  DEFAULT_GRID_SIZE,
  DEFAULT_PLAYER1_NAME,
  DEFAULT_PLAYER2_NAME,
  MAX_PLAYER_NAME_LENGTH,
} from './constants.js';
import type { SalonConfig } from './types.js';

export const salonConfigSchema = z.object({
  matchType: z.enum(['local', 'ai']),
  localMode: z.enum(['normal', 'chronoTurn', 'fat']),
  chronoSeconds: z.number().int().min(5).max(60),
  targetScore: z.number().int().min(1).max(30).nullable(),
  aiLevel: z.enum(['beginner', 'easy', 'moyen', 'hard']),
  aiChronoSeconds: z.number().int().min(5).max(60).nullable(),
  gridSize: z.number().int().min(4).max(8),
  player1Name: z.string().trim().max(MAX_PLAYER_NAME_LENGTH).optional(),
  player2Name: z.string().trim().max(MAX_PLAYER_NAME_LENGTH).optional(),
});

export const DEFAULT_SALON_CONFIG: SalonConfig = Object.freeze({
  matchType: 'local',
  localMode: 'normal',
  chronoSeconds: DEFAULT_CHRONO_SECONDS,
  targetScore: null,
  aiLevel: 'easy',
  aiChronoSeconds: null,
  gridSize: DEFAULT_GRID_SIZE,
  player1Name: DEFAULT_PLAYER1_NAME,
  player2Name: DEFAULT_PLAYER2_NAME,
});

export const SALON_STORAGE_KEY = 'fourandsquare:salon:v1';
export const SALON_STORAGE_VERSION = 1;
