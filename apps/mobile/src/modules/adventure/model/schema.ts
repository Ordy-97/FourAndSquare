import { z } from 'zod';
import type { LevelConfig } from '@fourandsquare/game-core';
import {
  chapterSanctuarySchema,
  LONG_CHAPTER_TIER_COSTS,
  SHORT_CHAPTER_LEVEL_COUNT,
  SHORT_CHAPTER_TIER_COSTS,
} from '../../sanctuary/index.js';
import { parseConfigWithFallback } from './levelConfigParseHelper.js';
import { validateTutorialStepsRefine } from './tutorialSchemaRefine.js';

const tutorialPointSchema = z.object({
  row: z.number().int().nonnegative(),
  col: z.number().int().nonnegative(),
});

const tutorialPrePlacedDotSchema = z.object({
  point: tutorialPointSchema,
  player: z.enum(['player1', 'player2', 'neutral']),
});

export const tutorialStepSchema = z.object({
  id: z.string().min(1),
  intent: z.enum(['build', 'complete', 'block', 'chain', 'best', 'fork']),
  idleMs: z.number().int().nonnegative().default(4000),
  bubbleMs: z.number().int().nonnegative().default(8000),
  bubbleKey: z.string().min(1),
  completeWhen: z.enum(['pointPlaced', 'squareFormed', 'blocked', 'chained']),
  preList: z.array(tutorialPrePlacedDotSchema).optional(),
  allowedCells: z.array(tutorialPointSchema).min(1).optional(),
});

export const calibrationBandSchema = z.object({
  expert: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]).optional(),
  casual: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]).optional(),
  novice: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]).optional(),
});

export const TEMPORARY_EXCLUDED_CHAPTERS: readonly string[] = [];

export const adventureLevelSchema = z
  .object({
    id: z.string().min(1),
    number: z.number().int().positive(),
    chapterId: z.string().min(1),
    nameKey: z.string().min(1),
    showAids: z.boolean().default(false),
    consumesLife: z.boolean().default(true),
    pacing: z.enum(['rise', 'peak', 'rest', 'boss', 'puzzle']).default('rise'),
    calibrationBand: calibrationBandSchema.optional(),
    adaptiveStart: z.number().int().min(1).default(2),
    maxStones: z.number().int().min(1).max(3).optional(),
    tutorial: z.array(tutorialStepSchema).default([]),
    introBubbleKey: z.string().optional(),
    opponentIntroKey: z.string().min(1).optional(),
    config: z.unknown().transform(parseConfigWithFallback),
  })
  .superRefine(validateTutorialStepsRefine)
  .refine(
    (lvl) => {
      if (TEMPORARY_EXCLUDED_CHAPTERS.includes(lvl.chapterId)) return true;
      const cfg = lvl.config as LevelConfig;
      if (!cfg.stars) return true;
      const { metric, two, three } = cfg.stars;
      if (metric === 'moves' || metric === 'seconds') {
        return three < two;
      }
      return three > two;
    },
    {
      message: 'Star criteria invalid: three and two ordering mismatch',
      path: ['config', 'stars', 'three'],
    },
  );

export const chapterUnlockRequirementSchema = z
  .object({
    starsRequired: z.number().int().nonnegative(),
    coinsPrice: z.number().int().nonnegative(),
  })
  .nullable();

export const chapterSchema = z
  .object({
    id: z.string().min(1),
    number: z.number().int().positive(),
    titleKey: z.string().min(1),
    colorKey: z.string().min(1),
    unlockRequirement: chapterUnlockRequirementSchema.default(null),
    sanctuary: chapterSanctuarySchema,
    levels: z.array(adventureLevelSchema).min(1),
  })
  .refine(
    (ch) => {
      const exp =
        ch.levels.length === SHORT_CHAPTER_LEVEL_COUNT
          ? SHORT_CHAPTER_TIER_COSTS
          : LONG_CHAPTER_TIER_COSTS;
      return ch.sanctuary.tiers.every((tier, idx) => tier.cost === exp[idx]);
    },
    {
      message: 'Sanctuary tier costs do not match chapter level count',
      path: ['sanctuary', 'tiers'],
    },
  )
  .refine(
    (ch) => {
      if (!ch.levels.every((lvl) => lvl.maxStones !== undefined)) return true;
      const stonesSum = ch.levels.reduce((acc, lvl) => acc + (lvl.maxStones ?? 0), 0);
      const tiersSum = ch.sanctuary.tiers.reduce((acc, tier) => acc + tier.cost, 0);
      return stonesSum === tiersSum;
    },
    {
      message: 'Level maxStones total must match chapter sanctuary tiers total cost',
      path: ['levels'],
    },
  );

export const adventureDataSchema = z.object({ boughtChapters: z.array(z.string()) });
