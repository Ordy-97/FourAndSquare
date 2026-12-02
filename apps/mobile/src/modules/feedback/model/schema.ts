import { z } from 'zod';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_CONFIG,
  FEEDBACK_KINDS,
  FEEDBACK_PLATFORMS,
  FEEDBACK_SENTIMENTS,
  FEEDBACK_THEMES,
} from '../config/feedbackConfig.js';

export const feedbackCategorySchema = z.enum(FEEDBACK_CATEGORIES);
export const feedbackSentimentSchema = z.enum(FEEDBACK_SENTIMENTS);
export const feedbackKindSchema = z.enum(FEEDBACK_KINDS);
export const feedbackPlatformSchema = z.enum(FEEDBACK_PLATFORMS);
export const feedbackThemeSchema = z.enum(FEEDBACK_THEMES);

export const feedbackContextSchema = z.object({
  levelId: z.string().min(1).optional(),
  chapterId: z.string().min(1).optional(),
  screen: z.string().min(1),
  iaLevel: z.number().int().min(0).max(8).optional(),
  aiStyle: z.string().min(1).optional(),
  consecutiveFailures: z.number().int().nonnegative().optional(),
  levelStars: z.number().int().min(0).max(3).optional(),
  appVersion: z.string().min(1),
  platform: feedbackPlatformSchema,
  language: z.string().min(1),
  theme: feedbackThemeSchema,
});

export const feedbackEntrySchema = z.object({
  clientId: z.string().min(1),
  deviceId: z.string().min(1),
  kind: feedbackKindSchema,
  sentiment: feedbackSentimentSchema.nullable(),
  categories: z.array(feedbackCategorySchema).max(FEEDBACK_CATEGORIES.length),
  message: z.string().max(FEEDBACK_CONFIG.messageMaxLength).nullable(),
  context: feedbackContextSchema,
  appVersion: z.string().min(1),
  createdAt: z.string().min(1),
});

export const feedbackStateSchema = z.object({
  surveyPromptCount: z.number().int().nonnegative().default(0),
  dismissCount: z.number().int().nonnegative().default(0),
  lastPromptedAt: z.number().int().nonnegative().nullable().default(null),
  submitted: z.boolean().default(false),
  difficultyLevelsReported: z.array(z.string().min(1)).default([]),
  queue: z.array(feedbackEntrySchema).max(FEEDBACK_CONFIG.queueMaxSize).default([]),
});
