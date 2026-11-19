import { z } from 'zod';

export const BONUS_IDS = ['hint', 'undo', 'hourglass', 'lock', 'replay'] as const;
export const bonusIdSchema = z.enum(BONUS_IDS);
export type BonusId = z.infer<typeof bonusIdSchema>;

export const giftedBonusesSchema = z.object({
  hint: z.number().int().nonnegative().optional(),
  undo: z.number().int().nonnegative().optional(),
  hourglass: z.number().int().nonnegative().optional(),
  lock: z.number().int().nonnegative().optional(),
  replay: z.number().int().nonnegative().optional(),
});

export type GiftedBonuses = z.infer<typeof giftedBonusesSchema>;

export const bonusPolicySchema = z.object({
  allowed: z.union([z.array(bonusIdSchema), z.literal('all'), z.literal('none')]).default('all'),
  gifted: giftedBonusesSchema.optional(),
  pure: z.boolean().default(false).optional(),
  starsRequireNoBonus: z.boolean().default(false).optional(),
});

export type BonusPolicy = z.infer<typeof bonusPolicySchema>;
