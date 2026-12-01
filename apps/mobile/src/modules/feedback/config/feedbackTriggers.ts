import { isBossSurveyEligible, isDifficultyEligible } from '../model/eligibility.js';
import type {
  FeedbackState,
  FeedbackTriggerContext,
  FeedbackTriggerDefinition,
  FeedbackTriggerId,
} from '../model/types.js';

export const FEEDBACK_TRIGGERS: readonly FeedbackTriggerDefinition[] = [
  {
    id: 'manual',
    surface: 'settings',
    isEligible: (context) => context.surface === 'settings',
  },
  {
    id: 'bossSurvey',
    surface: 'victoryModal',
    isEligible: isBossSurveyEligible,
  },
  {
    id: 'difficulty',
    surface: 'defeatModal',
    isEligible: isDifficultyEligible,
  },
];

export function getFeedbackTrigger(id: FeedbackTriggerId): FeedbackTriggerDefinition | undefined {
  return FEEDBACK_TRIGGERS.find((trigger) => trigger.id === id);
}

export function isFeedbackTriggerEligible(
  id: FeedbackTriggerId,
  context: FeedbackTriggerContext,
  state: FeedbackState,
): boolean {
  const trigger = getFeedbackTrigger(id);
  return trigger ? trigger.isEligible(context, state) : false;
}

export function findEligibleFeedbackTrigger(
  context: FeedbackTriggerContext,
  state: FeedbackState,
): FeedbackTriggerDefinition | undefined {
  return FEEDBACK_TRIGGERS.find(
    (trigger) => trigger.surface === context.surface && trigger.isEligible(context, state),
  );
}
