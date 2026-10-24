import type { z } from 'zod';
import type {
  adventureDataSchema,
  adventureLevelSchema,
  chapterSchema,
  chapterUnlockRequirementSchema,
  tutorialStepSchema,
} from './schema.js';

export * from './sequenceTypes.js';

export type TutorialStep = z.infer<typeof tutorialStepSchema>;
export type AdventureLevel = z.infer<typeof adventureLevelSchema>;
export type Chapter = z.infer<typeof chapterSchema>;
export type ChapterUnlockRequirement = z.infer<typeof chapterUnlockRequirementSchema>;
export type AdventureData = z.infer<typeof adventureDataSchema>;

export interface LevelNodePosition {
  readonly levelIndex: number;
  readonly xPercent: number;
  readonly yOffsetPx: number;
}

export type ObjectiveArchetype =
  'solo' | 'duel' | 'puzzle' | 'sprint' | 'precision' | 'constraints';

export interface ObjectiveDescription {
  readonly archetype: ObjectiveArchetype;
  readonly translationKey: string;
  readonly params: Record<string, string | number>;
}

export interface ObjectiveShortDescription {
  readonly archetype: ObjectiveArchetype;
  readonly translationKey: string;
  readonly params: Record<string, string | number>;
  readonly text: string;
}
