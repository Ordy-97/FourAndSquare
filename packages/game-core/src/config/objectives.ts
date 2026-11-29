import { z } from 'zod';

export const captureObjectiveSchema = z.object({
  type: z.literal('capture'),
  goldCount: z.number().int().positive(),
});

export const shapeObjectiveSchema = z.object({
  type: z.literal('shape'),
  shape: z.enum(['tilted', 'size3']),
  count: z.number().int().positive().default(1),
});

export const doubleSquareObjectiveSchema = z.object({
  type: z.literal('doubleSquare'),
  count: z.number().int().positive().default(1),
});

export const surviveObjectiveSchema = z.object({
  type: z.literal('survive'),
  turns: z.number().int().positive(),
});

export const customObjectiveSchema = z.discriminatedUnion('type', [
  captureObjectiveSchema,
  shapeObjectiveSchema,
  doubleSquareObjectiveSchema,
  surviveObjectiveSchema,
]);

export type CaptureObjective = z.infer<typeof captureObjectiveSchema>;
export type ShapeObjective = z.infer<typeof shapeObjectiveSchema>;
export type DoubleSquareObjective = z.infer<typeof doubleSquareObjectiveSchema>;
export type SurviveObjective = z.infer<typeof surviveObjectiveSchema>;
export type CustomObjective = z.infer<typeof customObjectiveSchema>;
