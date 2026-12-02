import type {
  FeedbackCategory,
  FeedbackKind,
  FeedbackPlatform,
  FeedbackSentiment,
  FeedbackTheme,
} from '../config/feedbackConfig.js';

export type FeedbackTriggerId = 'manual' | 'bossSurvey' | 'difficulty';
export type FeedbackSurface = 'settings' | 'victoryModal' | 'defeatModal';

export interface FeedbackContext {
  readonly levelId?: string;
  readonly chapterId?: string;
  readonly screen: string;
  readonly iaLevel?: number;
  readonly aiStyle?: string;
  readonly consecutiveFailures?: number;
  readonly levelStars?: number;
  readonly appVersion: string;
  readonly platform: FeedbackPlatform;
  readonly language: string;
  readonly theme: FeedbackTheme;
}

export interface FeedbackEntry {
  readonly clientId: string;
  readonly deviceId: string;
  readonly kind: FeedbackKind;
  readonly sentiment: FeedbackSentiment | null;
  readonly categories: readonly FeedbackCategory[];
  readonly message: string | null;
  readonly context: FeedbackContext;
  readonly appVersion: string;
  readonly createdAt: string;
}

export interface FeedbackState {
  readonly surveyPromptCount: number;
  readonly dismissCount: number;
  readonly lastPromptedAt: number | null;
  readonly submitted: boolean;
  readonly difficultyLevelsReported: readonly string[];
  readonly queue: readonly FeedbackEntry[];
}

export interface FeedbackTriggerContext {
  readonly surface: FeedbackSurface;
  readonly isVictory?: boolean;
  readonly levelId?: string;
  readonly levelNumber?: number;
  readonly pacing?: string;
  readonly consecutiveFailures?: number;
  readonly nowMs: number;
  readonly otherPromptShownInSession: boolean;
}

export interface FeedbackTriggerDefinition {
  readonly id: FeedbackTriggerId;
  readonly surface: FeedbackSurface;
  readonly isEligible: (context: FeedbackTriggerContext, state: FeedbackState) => boolean;
}

export const DEFAULT_FEEDBACK_STATE: FeedbackState = {
  surveyPromptCount: 0,
  dismissCount: 0,
  lastPromptedAt: null,
  submitted: false,
  difficultyLevelsReported: [],
  queue: [],
};
