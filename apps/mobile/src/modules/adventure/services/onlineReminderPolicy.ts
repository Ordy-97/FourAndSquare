export type OnlineReminderKind = 'friendly' | 'arena' | null;

export interface OnlineReminderPolicyInput {
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly levelNumber: number;
  readonly hasPlayedOnlineMatch: boolean;
  readonly isArenaUnlocked: boolean;
  readonly promptShownThisSession: boolean;
}

export function evaluateOnlineReminder(input: OnlineReminderPolicyInput): OnlineReminderKind {
  if (!input.isVictory || input.starsEarned < 3 || input.levelNumber < 2) return null;
  if (input.hasPlayedOnlineMatch || input.promptShownThisSession) return null;
  return input.isArenaUnlocked ? 'arena' : 'friendly';
}
