import { z } from 'zod';
import { ONLINE_TERRAIN_IDS } from '@fourandsquare/game-core';
import { DEFAULT_CHRONO_SECONDS, DEFAULT_GRID_SIZE, MAX_PLAYER_NAME_LENGTH } from './constants.js';
import type { SalonConfig } from './types.js';

export const salonConfigSchema = z.object({
  matchType: z.enum(['local', 'ai']),
  localMode: z.enum(['normal', 'chronoTurn', 'fat']),
  chronoSeconds: z.number().int().min(5).max(60),
  targetScore: z.number().int().min(1).max(30).nullable(),
  aiLevel: z.enum(['beginner', 'easy', 'moyen', 'hard']),
  aiChronoSeconds: z.number().int().min(5).max(60).nullable(),
  gridSize: z.number().int().min(4).max(10),
  terrainId: z.enum(ONLINE_TERRAIN_IDS).optional(),
  gridRows: z.number().int().min(4).max(10).optional(),
  gridCols: z.number().int().min(4).max(9).optional(),
  squareSizes: z
    .object({
      min: z.number().int().min(1).max(9).optional(),
      max: z.number().int().min(1).max(9).optional(),
      points: z.record(z.string(), z.number().int().positive()).optional(),
    })
    .optional(),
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
  terrainId: 'eclair',
  gridRows: DEFAULT_GRID_SIZE,
  gridCols: DEFAULT_GRID_SIZE,
});

export const SALON_STORAGE_KEY = 'fourandsquare:salon:v1';
export const SALON_STORAGE_VERSION = 2;
