import { beforeEach, describe, expect, it } from 'vitest';
import {
  recordSessionPrompt,
  resetSessionPrompts,
} from '../../../shared/lib/sessionPromptArbiter.js';
import { defaultAccountLocalState } from '../model/schema.js';
import { canShowAccountReminder, recordReminderDismissal } from './accountReminderPolicy.js';

describe('accountReminderPolicy', () => {
  beforeEach(() => {
    resetSessionPrompts();
  });

  it('blocks when feature flag is off, already linked, or no sanctuary tier built', () => {
    expect(
      canShowAccountReminder({
        accountFlagEnabled: false,
        isLinked: false,
        builtTiers: 1,
        localState: defaultAccountLocalState,
        trigger: 'chapter1',
      }),
    ).toBe(false);

    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: true,
        builtTiers: 2,
        localState: defaultAccountLocalState,
        trigger: 'chapter1',
      }),
    ).toBe(false);

    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 0,
        localState: defaultAccountLocalState,
        trigger: 'chapter1',
      }),
    ).toBe(false);
  });

  it('waits for next distinct trigger after refusal and stops after 3 dismissals', () => {
    let state = defaultAccountLocalState;
    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 1,
        localState: state,
        trigger: 'chapter1',
      }),
    ).toBe(true);

    state = recordReminderDismissal(state, 'chapter1');
    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 1,
        localState: state,
        trigger: 'chapter1',
      }),
    ).toBe(false);
    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 1,
        localState: state,
        trigger: 'streak7',
      }),
    ).toBe(true);

    state = recordReminderDismissal(state, 'streak7');
    state = recordReminderDismissal(state, 'arenaOpen');
    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 1,
        localState: state,
        trigger: 'leaguePromotion',
      }),
    ).toBe(false);
  });

  it('respects sessionPromptArbiter when another prompt was already shown', () => {
    recordSessionPrompt('push');
    expect(
      canShowAccountReminder({
        accountFlagEnabled: true,
        isLinked: false,
        builtTiers: 1,
        localState: defaultAccountLocalState,
        trigger: 'chapter1',
      }),
    ).toBe(false);
  });
});
