import { describe, expect, it } from 'vitest';
import { FEEDBACK_CONFIG } from '../config/feedbackConfig.js';
import {
  FEEDBACK_TRIGGERS,
  findEligibleFeedbackTrigger,
  isFeedbackTriggerEligible,
} from '../config/feedbackTriggers.js';
import {
  DEFAULT_FEEDBACK_STATE,
  type FeedbackState,
  type FeedbackTriggerContext,
} from './types.js';

const NOW_MS = 1_800_000_000_000;

function makeVictoryContext(overrides?: Partial<FeedbackTriggerContext>): FeedbackTriggerContext {
  return {
    surface: 'victoryModal',
    isVictory: true,
    levelId: 'level-12',
    levelNumber: 12,
    pacing: 'boss',
    nowMs: NOW_MS,
    otherPromptShownInSession: false,
    ...overrides,
  };
}

function makeDefeatContext(overrides?: Partial<FeedbackTriggerContext>): FeedbackTriggerContext {
  return {
    surface: 'defeatModal',
    isVictory: false,
    levelId: 'level-8',
    levelNumber: 8,
    consecutiveFailures: 3,
    nowMs: NOW_MS,
    otherPromptShownInSession: false,
    ...overrides,
  };
}

describe('feedback triggers & eligibility', () => {
  it('registers 3 triggers in V1', () => {
    expect(FEEDBACK_TRIGGERS.map((t) => t.id)).toEqual(['manual', 'bossSurvey', 'difficulty']);
  });

  it('manual trigger is always eligible on settings regardless of limits and cooldown', () => {
    const exhaustedState: FeedbackState = {
      surveyPromptCount: 3,
      dismissCount: 2,
      lastPromptedAt: NOW_MS - 1000,
      submitted: true,
      difficultyLevelsReported: ['level-12'],
      queue: [],
    };
    const ctx: FeedbackTriggerContext = {
      surface: 'settings',
      nowMs: NOW_MS,
      otherPromptShownInSession: true,
    };
    expect(isFeedbackTriggerEligible('manual', ctx, exhaustedState)).toBe(true);
    expect(findEligibleFeedbackTrigger(ctx, exhaustedState)?.id).toBe('manual');
  });

  it('bossSurvey is eligible on boss levels >= 12 (12, 22, 32, 42, 52, 62, 72)', () => {
    for (const lvl of [12, 22, 32, 42, 52, 62, 72]) {
      const ctx = makeVictoryContext({ levelId: `level-${lvl}`, levelNumber: lvl, pacing: 'boss' });
      expect(isFeedbackTriggerEligible('bossSurvey', ctx, DEFAULT_FEEDBACK_STATE)).toBe(true);
    }
  });

  it('bossSurvey rejects non-boss levels, levels < 12, and defeats', () => {
    const rejected = [
      makeVictoryContext({ levelNumber: 11, pacing: 'boss' }),
      makeVictoryContext({ levelNumber: 6, pacing: 'peak' }),
      makeVictoryContext({ levelNumber: 15, pacing: 'rise' }),
      makeVictoryContext({ isVictory: false }),
    ];
    for (const ctx of rejected) {
      expect(isFeedbackTriggerEligible('bossSurvey', ctx, DEFAULT_FEEDBACK_STATE)).toBe(false);
    }
  });

  it('bossSurvey enforces 30-day cooldown, max prompts (3), max dismissals (2), and permanent stop', () => {
    const ctx = makeVictoryContext();
    const within = {
      ...DEFAULT_FEEDBACK_STATE,
      lastPromptedAt: NOW_MS - (FEEDBACK_CONFIG.cooldownMs - 1000),
    };
    const after = {
      ...DEFAULT_FEEDBACK_STATE,
      lastPromptedAt: NOW_MS - FEEDBACK_CONFIG.cooldownMs,
    };
    expect(isFeedbackTriggerEligible('bossSurvey', ctx, within)).toBe(false);
    expect(isFeedbackTriggerEligible('bossSurvey', ctx, after)).toBe(true);

    const blockedStates: FeedbackState[] = [
      { ...DEFAULT_FEEDBACK_STATE, surveyPromptCount: FEEDBACK_CONFIG.maxSurveyPrompts },
      { ...DEFAULT_FEEDBACK_STATE, dismissCount: FEEDBACK_CONFIG.maxDismissals },
      { ...DEFAULT_FEEDBACK_STATE, submitted: true },
    ];
    for (const state of blockedStates) {
      expect(isFeedbackTriggerEligible('bossSurvey', ctx, state)).toBe(false);
    }
  });

  it('bossSurvey yields when another session prompt has already been shown', () => {
    const ctx = makeVictoryContext({ otherPromptShownInSession: true });
    expect(isFeedbackTriggerEligible('bossSurvey', ctx, DEFAULT_FEEDBACK_STATE)).toBe(false);
  });

  it('difficulty trigger activates at >= 3 consecutive failures and only once per level', () => {
    expect(
      isFeedbackTriggerEligible(
        'difficulty',
        makeDefeatContext({ consecutiveFailures: 2 }),
        DEFAULT_FEEDBACK_STATE,
      ),
    ).toBe(false);
    expect(
      isFeedbackTriggerEligible(
        'difficulty',
        makeDefeatContext({ consecutiveFailures: 3 }),
        DEFAULT_FEEDBACK_STATE,
      ),
    ).toBe(true);

    const reported: FeedbackState = {
      ...DEFAULT_FEEDBACK_STATE,
      difficultyLevelsReported: ['level-8'],
    };
    expect(
      isFeedbackTriggerEligible('difficulty', makeDefeatContext({ levelId: 'level-8' }), reported),
    ).toBe(false);
    expect(
      isFeedbackTriggerEligible('difficulty', makeDefeatContext({ levelId: 'level-9' }), reported),
    ).toBe(true);
  });
});
