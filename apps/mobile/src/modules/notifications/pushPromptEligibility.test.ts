import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PUSH_PROMPT_STATE,
  PUSH_PROMPT_COOLDOWN_MS,
  shouldShowPushPrompt,
  type PushPromptEligibilityInput,
} from './index.js';

function baseInput(
  overrides: Partial<PushPromptEligibilityInput> = {},
): PushPromptEligibilityInput {
  return {
    isSupported: true,
    isSubscribed: false,
    permission: 'default',
    needsIosInstall: false,
    firstLaunchDone: true,
    isPlayScreen: false,
    isStandalone: false,
    completedLevelsCount: 1,
    promptState: DEFAULT_PUSH_PROMPT_STATE,
    nowMs: 1_700_000_000_000,
    ...overrides,
  };
}

describe('shouldShowPushPrompt', () => {
  it('shows modal after completing level 1 or when newly installed standalone', () => {
    expect(shouldShowPushPrompt(baseInput())).toBe(true);
    expect(shouldShowPushPrompt(baseInput({ completedLevelsCount: 0, isStandalone: true }))).toBe(
      true,
    );
  });

  it('hides modal when new web user has not completed level 1 or during gameplay', () => {
    expect(shouldShowPushPrompt(baseInput({ completedLevelsCount: 0, isStandalone: false }))).toBe(
      false,
    );
    expect(shouldShowPushPrompt(baseInput({ isPlayScreen: true }))).toBe(false);
    expect(shouldShowPushPrompt(baseInput({ firstLaunchDone: false }))).toBe(false);
  });

  it('respects 72h cooldown and permanent cap after 2 dismissals', () => {
    const now = 1_700_000_000_000;
    expect(
      shouldShowPushPrompt(
        baseInput({
          nowMs: now,
          promptState: {
            ...DEFAULT_PUSH_PROMPT_STATE,
            dismissCount: 1,
            lastPromptedAt: now - 1000,
          },
        }),
      ),
    ).toBe(false);

    expect(
      shouldShowPushPrompt(
        baseInput({
          nowMs: now,
          promptState: {
            ...DEFAULT_PUSH_PROMPT_STATE,
            dismissCount: 1,
            lastPromptedAt: now - PUSH_PROMPT_COOLDOWN_MS - 10,
          },
        }),
      ),
    ).toBe(true);

    expect(
      shouldShowPushPrompt(
        baseInput({
          nowMs: now,
          promptState: {
            ...DEFAULT_PUSH_PROMPT_STATE,
            dismissCount: 2,
            dismissedPermanently: true,
            lastPromptedAt: now - PUSH_PROMPT_COOLDOWN_MS * 10,
          },
        }),
      ),
    ).toBe(false);
  });

  it('never prompts when already subscribed, denied, or requiring iOS home-screen install', () => {
    expect(shouldShowPushPrompt(baseInput({ isSubscribed: true }))).toBe(false);
    expect(shouldShowPushPrompt(baseInput({ permission: 'denied' }))).toBe(false);
    expect(shouldShowPushPrompt(baseInput({ needsIosInstall: true }))).toBe(false);
  });
});
