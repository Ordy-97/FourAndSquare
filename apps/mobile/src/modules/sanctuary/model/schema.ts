import { z } from 'zod';
import { findCatalogItem } from '../../cosmetics/index.js';

export const sanctuaryTierSchema = z.object({
  cost: z.number().int().positive(),
  nameKey: z.string().min(1),
  rewardId: z
    .string()
    .min(1)
    .refine((id) => Boolean(findCatalogItem(id)), { message: 'Unknown cosmetic rewardId' }),
  secondaryRewardId: z
    .string()
    .min(1)
    .refine((id) => Boolean(findCatalogItem(id)), {
      message: 'Unknown cosmetic secondaryRewardId',
    })
    .optional(),
  art: z.string().min(1),
});

export const chapterSanctuarySchema = z.object({
  id: z.string().min(1),
  nameKey: z.string().min(1),
  loreKey: z.string().min(1),
  ruinArt: z.string().min(1),
  ghostArt: z.string().min(1),
  tiers: z.tuple([
    sanctuaryTierSchema,
    sanctuaryTierSchema,
    sanctuaryTierSchema,
    sanctuaryTierSchema,
  ]),
});

export const chapterProgressSchema = z.object({
  builtTiers: z.number().int().min(0).max(4).default(0),
  stones: z.number().int().nonnegative().default(0),
});

export const pendingBuildSchema = z.object({
  chapterId: z.string().min(1),
  fromTier: z.number().int().min(0).max(4),
  toTier: z.number().int().min(0).max(4),
  rewardIds: z.array(z.string().min(1)),
  stonesGained: z.number().int().nonnegative().default(0),
});

export const sanctuaryDataSchema = z.object({
  progress: z.record(z.string().min(1), chapterProgressSchema).default({}),
  reserve: z.number().int().nonnegative().default(0),
  chapterReserves: z.record(z.string().min(1), z.number().int().nonnegative()).default({}),
  pendingBuilds: z.array(pendingBuildSchema).default([]),
  buildsWatched: z.number().int().nonnegative().default(0),
  lastBuild: pendingBuildSchema.nullable().default(null),
  creditedAttemptIds: z.array(z.string().min(1)).default([]),
});

export type SanctuaryTier = z.infer<typeof sanctuaryTierSchema>;
export type ChapterSanctuary = z.infer<typeof chapterSanctuarySchema>;
export type ChapterSanctuaryProgress = z.infer<typeof chapterProgressSchema>;
export type PendingBuild = z.infer<typeof pendingBuildSchema>;
export type SanctuaryData = z.infer<typeof sanctuaryDataSchema>;

export const DEFAULT_SANCTUARY_DATA: SanctuaryData = {
  progress: {},
  reserve: 0,
  chapterReserves: {},
  pendingBuilds: [],
  buildsWatched: 0,
  lastBuild: null,
  creditedAttemptIds: [],
};
