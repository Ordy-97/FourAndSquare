import { z } from 'zod';

export const MOTIF_IDS = [
  'nested',
  'fork',
  'chain',
  'giant',
  'wall',
  'cool',
  'gold',
  'comeback',
] as const;

export const motifIdSchema = z.enum(MOTIF_IDS);
export type MotifId = z.infer<typeof motifIdSchema>;

export const MOTIF_TIER_THRESHOLDS = {
  bronze: 1,
  silver: 5,
  gold: 15,
} as const;

export const STAR_CHALLENGE_KINDS = ['moves', 'seconds', 'margin', 'noBonus'] as const;
export const starChallengeKindSchema = z.enum(STAR_CHALLENGE_KINDS);
export type StarChallengeKind = z.infer<typeof starChallengeKindSchema>;

export const starChallengeSchema = z.object({
  kind: starChallengeKindSchema,
  value: z.number().int().nonnegative().optional(),
});
export type StarChallenge = z.infer<typeof starChallengeSchema>;

export const starSlotsSchema = z.object({
  motif: motifIdSchema,
  challenge: starChallengeSchema,
});
export type StarSlotsConfig = z.infer<typeof starSlotsSchema>;
