import { z } from 'zod';
import { pointSchema } from './point.js';

export const baseModifierSchema = z.object({
  startsAtTurn: z.number().int().positive().default(1),
});

export const goldModifierSchema = baseModifierSchema.extend({
  type: z.literal('gold'),
  dots: z.array(pointSchema).default([]),
  candidates: z.array(pointSchema).optional(),
  count: z.number().int().positive().optional(),
});

export const iceModifierSchema = baseModifierSchema.extend({
  type: z.literal('ice'),
  dots: z.array(pointSchema).default([]),
});

export const tideModifierSchema = baseModifierSchema.extend({
  type: z.literal('tide'),
  everyTurns: z.number().int().positive(),
  warnTurns: z.number().int().positive().default(1),
});

export const neutralModifierSchema = baseModifierSchema.extend({
  type: z.literal('neutral'),
  dots: z.array(pointSchema).default([]),
});

export const boardModifierSchema = z.discriminatedUnion('type', [
  goldModifierSchema,
  iceModifierSchema,
  tideModifierSchema,
  neutralModifierSchema,
]);

export type GoldModifier = z.infer<typeof goldModifierSchema>;
export type IceModifier = z.infer<typeof iceModifierSchema>;
export type TideModifier = z.infer<typeof tideModifierSchema>;
export type NeutralModifier = z.infer<typeof neutralModifierSchema>;
export type BoardModifier = z.infer<typeof boardModifierSchema>;
