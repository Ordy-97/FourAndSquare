import { z } from 'zod';

export const pointSchema = z.object({
  row: z.number().int().nonnegative(),
  col: z.number().int().nonnegative(),
});

export const prePlacedDotSchema = z.object({
  id: z.string().optional(),
  point: pointSchema,
  player: z.enum(['player1', 'player2', 'neutral']),
});

export type Point = z.infer<typeof pointSchema>;
export type PointInput = z.input<typeof pointSchema>;
export type PrePlacedDot = z.infer<typeof prePlacedDotSchema>;
export type PrePlacedDotInput = z.input<typeof prePlacedDotSchema>;
