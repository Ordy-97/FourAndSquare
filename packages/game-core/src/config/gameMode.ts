import { z } from 'zod';

export const GAME_MODES = ['normal', 'chronoTurn', 'fat', 'targetScore'] as const;

export const gameModeSchema = z.enum(GAME_MODES);

export type GameMode = z.infer<typeof gameModeSchema>;
