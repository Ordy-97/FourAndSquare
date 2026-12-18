import { hasPromptShownInSession } from '../../../shared/lib/sessionPromptArbiter.js';
import { ACCOUNT_REMINDER_MAX_DISMISSALS } from '../config/accountConfig.js';
import type { AccountLocalState, AccountReminderTrigger } from '../model/types.js';

export interface AccountReminderEligibilityInput {
  readonly accountFlagEnabled: boolean;
  readonly isLinked: boolean;
  readonly builtTiers: number;
  readonly localState: AccountLocalState;
  readonly trigger: AccountReminderTrigger;
}

export function canShowAccountReminder(input: AccountReminderEligibilityInput): boolean {
  if (!input.accountFlagEnabled) return false;
  if (input.isLinked) return false;
  if (input.builtTiers < 1) return false;
  if (input.localState.reminderDismissCount >= ACCOUNT_REMINDER_MAX_DISMISSALS) return false;
  if (input.localState.dismissedTriggers.includes(input.trigger)) return false;
  if (hasPromptShownInSession('accountLink')) return false;
  return true;
}

export function recordReminderDismissal(
  state: AccountLocalState,
  trigger: AccountReminderTrigger,
): AccountLocalState {
  const dismissedTriggers = state.dismissedTriggers.includes(trigger)
    ? state.dismissedTriggers
    : [...state.dismissedTriggers, trigger];
  return {
    ...state,
    reminderDismissCount: state.reminderDismissCount + 1,
    dismissedTriggers,
  };
}
