import { z } from 'zod';

export const VICTORY_CONDITIONS = [
  'targetScore',
  'maxSquares',
  'fat',
  'noConcede',
  'survive',
] as const;

export const victoryConditionSchema = z.enum(VICTORY_CONDITIONS);

export type VictoryCondition = z.infer<typeof victoryConditionSchema>;
