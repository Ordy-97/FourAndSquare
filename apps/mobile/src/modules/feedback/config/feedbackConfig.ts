import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';
import type { SvgIconComponent } from '@mui/icons-material';

export const FEEDBACK_STORAGE_KEY = 'fourandsquare:feedback:v1';
export const FEEDBACK_SCHEMA_VERSION = 1;
export const FEEDBACK_APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

export const FEEDBACK_CATEGORIES = ['tooHard', 'bug', 'economy', 'idea', 'other'] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_SENTIMENTS = ['negative', 'neutral', 'positive'] as const;
export type FeedbackSentiment = (typeof FEEDBACK_SENTIMENTS)[number];

export const FEEDBACK_KINDS = ['survey', 'difficulty', 'manual'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_PLATFORMS = ['web', 'android', 'ios'] as const;
export type FeedbackPlatform = (typeof FEEDBACK_PLATFORMS)[number];

export const FEEDBACK_THEMES = ['light', 'dark'] as const;
export type FeedbackTheme = (typeof FEEDBACK_THEMES)[number];

export interface SentimentOptionConfig {
  readonly id: FeedbackSentiment;
  readonly labelKey: string;
  readonly Icon: SvgIconComponent;
  readonly color: 'error' | 'warning' | 'success';
}

export const FEEDBACK_SENTIMENT_OPTIONS: readonly SentimentOptionConfig[] = [
  {
    id: 'negative',
    labelKey: 'feedback.sentiment.options.negative',
    Icon: SentimentDissatisfiedIcon,
    color: 'error',
  },
  {
    id: 'neutral',
    labelKey: 'feedback.sentiment.options.neutral',
    Icon: SentimentNeutralIcon,
    color: 'warning',
  },
  {
    id: 'positive',
    labelKey: 'feedback.sentiment.options.positive',
    Icon: SentimentVerySatisfiedIcon,
    color: 'success',
  },
];

export interface CategoryOptionConfig {
  readonly id: FeedbackCategory;
  readonly labelKey: string;
}

export const FEEDBACK_CATEGORY_OPTIONS: readonly CategoryOptionConfig[] = FEEDBACK_CATEGORIES.map(
  (id) => ({
    id,
    labelKey: `feedback.categories.${id}`,
  }),
);

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const COOLDOWN_DAYS = 30;

export const FEEDBACK_CONFIG = {
  surveyMinLevel: 12,
  surveyPacing: ['boss'] as readonly string[],
  cooldownDays: COOLDOWN_DAYS,
  cooldownMs: COOLDOWN_DAYS * MS_PER_DAY,
  maxSurveyPrompts: 3,
  maxDismissals: 2,
  difficultyFailStreak: 3,
  difficultyCategory: 'tooHard' as FeedbackCategory,
  messageMaxLength: 500,
  queueMaxSize: 20,
  autoCloseDelayMs: 1400,
} as const;
