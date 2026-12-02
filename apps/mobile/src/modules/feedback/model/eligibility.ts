import { FEEDBACK_CONFIG } from '../config/feedbackConfig.js';
import type { FeedbackState, FeedbackTriggerContext } from './types.js';

export function isCooldownElapsed(lastPromptedAt: number | null, nowMs: number): boolean {
  if (lastPromptedAt === null) return true;
  return nowMs - lastPromptedAt >= FEEDBACK_CONFIG.cooldownMs;
}

function hasSurveyBudget(state: FeedbackState, nowMs: number): boolean {
  if (state.submitted) return false;
  if (state.surveyPromptCount >= FEEDBACK_CONFIG.maxSurveyPrompts) return false;
  if (state.dismissCount >= FEEDBACK_CONFIG.maxDismissals) return false;
  return isCooldownElapsed(state.lastPromptedAt, nowMs);
}

export function isBossSurveyEligible(
  context: FeedbackTriggerContext,
  state: FeedbackState,
): boolean {
  if (context.surface !== 'victoryModal' || context.isVictory !== true) return false;
  if (context.otherPromptShownInSession) return false;
  if (!hasSurveyBudget(state, context.nowMs)) return false;

  const levelNumber = context.levelNumber ?? 0;
  const pacing = context.pacing ?? '';
  return (
    levelNumber >= FEEDBACK_CONFIG.surveyMinLevel && FEEDBACK_CONFIG.surveyPacing.includes(pacing)
  );
}

export function isDifficultyEligible(
  context: FeedbackTriggerContext,
  state: FeedbackState,
): boolean {
  if (context.surface !== 'defeatModal' || context.isVictory !== false) return false;
  if (!context.levelId) return false;
  if ((context.consecutiveFailures ?? 0) < FEEDBACK_CONFIG.difficultyFailStreak) return false;
  return !state.difficultyLevelsReported.includes(context.levelId);
}
