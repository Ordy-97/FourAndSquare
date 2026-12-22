export type SessionPromptId =
  | 'push'
  | 'pwaInstall'
  | 'shopTour'
  | 'arenaUnlock'
  | 'bossSurvey'
  | 'onlineReminder'
  | 'discovery'
  | 'accountLink'
  | 'mapWidgetTour'
  | 'adsConsent'
  | 'dailyGift'
  | 'chestReady';

const shownPrompts = new Set<SessionPromptId>();

export function recordSessionPrompt(id: SessionPromptId): void {
  shownPrompts.add(id);
}

export function hasPromptShownInSession(exclude?: SessionPromptId): boolean {
  for (const id of shownPrompts) {
    if (id !== exclude) return true;
  }
  return false;
}

export function getSessionPromptsShown(): readonly SessionPromptId[] {
  return Array.from(shownPrompts);
}

export function resetSessionPrompts(): void {
  shownPrompts.clear();
}
