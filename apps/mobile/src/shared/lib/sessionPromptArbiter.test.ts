import { beforeEach, describe, expect, it } from 'vitest';
import {
  getSessionPromptsShown,
  hasPromptShownInSession,
  recordSessionPrompt,
  resetSessionPrompts,
} from './sessionPromptArbiter.js';

describe('sessionPromptArbiter', () => {
  beforeEach(() => {
    resetSessionPrompts();
  });

  it('starts empty with no prompts shown', () => {
    expect(hasPromptShownInSession()).toBe(false);
    expect(getSessionPromptsShown()).toEqual([]);
  });

  it('records shown prompts and detects other prompts in session', () => {
    recordSessionPrompt('push');
    expect(hasPromptShownInSession()).toBe(true);
    expect(hasPromptShownInSession('bossSurvey')).toBe(true);
    expect(hasPromptShownInSession('push')).toBe(false);
    expect(getSessionPromptsShown()).toEqual(['push']);
  });

  it('deduplicates repeated records for the same prompt', () => {
    recordSessionPrompt('pwaInstall');
    recordSessionPrompt('pwaInstall');
    recordSessionPrompt('shopTour');
    expect(getSessionPromptsShown()).toEqual(['pwaInstall', 'shopTour']);
    expect(hasPromptShownInSession('pwaInstall')).toBe(true);
  });

  it('resets recorded prompts', () => {
    recordSessionPrompt('arenaUnlock');
    resetSessionPrompts();
    expect(hasPromptShownInSession()).toBe(false);
    expect(getSessionPromptsShown()).toEqual([]);
  });

  it('tracks adsConsent as a distinct session prompt', () => {
    recordSessionPrompt('adsConsent');
    expect(hasPromptShownInSession()).toBe(true);
    expect(hasPromptShownInSession('adsConsent')).toBe(false);
    expect(hasPromptShownInSession('push')).toBe(true);
  });
});
