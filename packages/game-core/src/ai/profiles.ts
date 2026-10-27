import type { AiProfile, AiProfileKey } from './types.js';

export const AI_PROFILE_BEGINNER: AiProfile = Object.freeze({
  id: 'beginner',
  name: 'Beginner',
  attackRate: 0.2,
  defenseRate: 0.0,
  constructionStrategy: 'random',
  constructionRandomWeight: 1.0,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: true,
  hasPerceptionBias: false,
});

export const AI_PROFILE_BEGINNER_EASY: AiProfile = Object.freeze({
  id: 'beginner-easy',
  name: 'Beginner Easy',
  attackRate: 0.5,
  defenseRate: 0.25,
  constructionStrategy: 'simple-alignment',
  constructionRandomWeight: 0.7,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: true,
  hasPerceptionBias: false,
});

export const AI_PROFILE_EASY_BEGINNER: AiProfile = Object.freeze({
  id: 'easy-beginner',
  name: 'Easy Beginner',
  attackRate: 0.7,
  defenseRate: 0.4,
  constructionStrategy: 'simple-alignment',
  constructionRandomWeight: 0.5,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: true,
  hasPerceptionBias: false,
});

export const AI_PROFILE_EASY: AiProfile = Object.freeze({
  id: 'easy',
  name: 'Easy',
  attackRate: 0.85,
  defenseRate: 0.6,
  constructionStrategy: 'small-adjacent',
  constructionRandomWeight: 0.3,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: true,
  hasPerceptionBias: true,
});

export const AI_PROFILE_EASY_MOYEN: AiProfile = Object.freeze({
  id: 'easy-moyen',
  name: 'Easy Moyen',
  attackRate: 0.95,
  defenseRate: 0.75,
  constructionStrategy: 'active-and-sabotage',
  constructionRandomWeight: 0.25,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: false,
  hasPerceptionBias: true,
});

export const AI_PROFILE_MOYEN: AiProfile = Object.freeze({
  id: 'moyen',
  name: 'Moyen',
  attackRate: 1.0,
  defenseRate: 0.85,
  constructionStrategy: 'active-and-sabotage',
  constructionRandomWeight: 0.2,
  allowForks: true,
  forksSmallSquaresOnly: true,
  allowCombos: false,
  isAntiFrustrationActive: false,
  hasPerceptionBias: true,
});

export const AI_PROFILE_MOYEN_HARD: AiProfile = Object.freeze({
  id: 'moyen-hard',
  name: 'Moyen Hard',
  attackRate: 1.0,
  defenseRate: 0.95,
  constructionStrategy: 'active-and-sabotage',
  constructionRandomWeight: 0.15,
  allowForks: true,
  forksSmallSquaresOnly: false,
  allowCombos: true,
  isAntiFrustrationActive: false,
  hasPerceptionBias: false,
});

export const AI_PROFILE_HARD: AiProfile = Object.freeze({
  id: 'hard',
  name: 'Hard',
  attackRate: 1.0,
  defenseRate: 1.0,
  constructionStrategy: 'active-and-sabotage',
  constructionRandomWeight: 0.0,
  allowForks: true,
  forksSmallSquaresOnly: false,
  allowCombos: true,
  isAntiFrustrationActive: false,
  hasPerceptionBias: false,
});

export const AI_PROFILES: Readonly<Record<AiProfileKey, AiProfile>> = Object.freeze({
  beginner: AI_PROFILE_BEGINNER,
  'beginner-easy': AI_PROFILE_BEGINNER_EASY,
  'easy-beginner': AI_PROFILE_EASY_BEGINNER,
  easy: AI_PROFILE_EASY,
  'easy-moyen': AI_PROFILE_EASY_MOYEN,
  moyen: AI_PROFILE_MOYEN,
  'moyen-hard': AI_PROFILE_MOYEN_HARD,
  hard: AI_PROFILE_HARD,
});

const NUMERIC_LEVEL_MAP: readonly AiProfile[] = Object.freeze([
  AI_PROFILE_BEGINNER, // 0
  AI_PROFILE_BEGINNER, // 1
  AI_PROFILE_BEGINNER_EASY, // 2
  AI_PROFILE_EASY_BEGINNER, // 3
  AI_PROFILE_EASY, // 4
  AI_PROFILE_EASY_MOYEN, // 5
  AI_PROFILE_MOYEN, // 6
  AI_PROFILE_MOYEN_HARD, // 7
  AI_PROFILE_HARD, // 8
]);

export function resolveAiProfile(input: AiProfile | AiProfileKey | number): AiProfile {
  if (typeof input === 'object' && input !== null) {
    return input;
  }
  if (typeof input === 'number') {
    const clamped = Math.max(0, Math.min(NUMERIC_LEVEL_MAP.length - 1, Math.floor(input)));
    return NUMERIC_LEVEL_MAP[clamped] ?? AI_PROFILE_BEGINNER;
  }
  return AI_PROFILES[input] ?? AI_PROFILE_BEGINNER;
}
