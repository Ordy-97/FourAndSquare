import { MOTIF_IDS, type MotifId } from '@fourandsquare/game-core';
import { z } from 'zod';

export const motifTierSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);

export type MotifTier = z.infer<typeof motifTierSchema>;

function buildRecordShape<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    nested: valueSchema,
    fork: valueSchema,
    chain: valueSchema,
    giant: valueSchema,
    wall: valueSchema,
    cool: valueSchema,
    gold: valueSchema,
    comeback: valueSchema,
  });
}

export const motifsDataSchema = z.object({
  counts: buildRecordShape(z.number().int().nonnegative().default(0)),
  tier: buildRecordShape(motifTierSchema.default(0)),
  firstSeenAt: z.record(z.string(), z.number().int().nonnegative()).default({}),
  creditedAttemptIds: z.array(z.string()).default([]),
});

export type MotifsData = z.infer<typeof motifsDataSchema>;

function createZeroCounts(): Record<MotifId, number> {
  return Object.fromEntries(MOTIF_IDS.map((id) => [id, 0])) as Record<MotifId, number>;
}

function createZeroTiers(): Record<MotifId, MotifTier> {
  return Object.fromEntries(MOTIF_IDS.map((id) => [id, 0])) as Record<MotifId, MotifTier>;
}

export const DEFAULT_MOTIFS_DATA: MotifsData = {
  counts: createZeroCounts(),
  tier: createZeroTiers(),
  firstSeenAt: {},
  creditedAttemptIds: [],
};
