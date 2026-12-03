import { describe, expect, it } from 'vitest';
import { INITIAL_AIMLESS_STATE, recordAimlessEvaluation } from './aimlessTracker.js';

describe('aimlessTracker', () => {
  it('triggers at threshold 3 consecutive non-progress moves', () => {
    const r1 = recordAimlessEvaluation(INITIAL_AIMLESS_STATE, false, 3);
    expect(r1.justTriggered).toBe(false);
    expect(r1.nextState.consecutiveAimless).toBe(1);

    const r2 = recordAimlessEvaluation(r1.nextState, false, 3);
    expect(r2.justTriggered).toBe(false);
    expect(r2.nextState.consecutiveAimless).toBe(2);

    const r3 = recordAimlessEvaluation(r2.nextState, false, 3);
    expect(r3.justTriggered).toBe(true);
    expect(r3.nextState.isTriggered).toBe(true);
    expect(r3.nextState.totalAimless).toBe(3);

    const r4 = recordAimlessEvaluation(r3.nextState, false, 3);
    expect(r4.justTriggered).toBe(false);
    expect(r4.nextState.consecutiveAimless).toBe(4);
  });

  it('resets consecutive count and trigger on progress move while preserving totalAimless', () => {
    const r1 = recordAimlessEvaluation(INITIAL_AIMLESS_STATE, false, 3);
    const r2 = recordAimlessEvaluation(r1.nextState, false, 3);
    const r3 = recordAimlessEvaluation(r2.nextState, false, 3);
    expect(r3.nextState.isTriggered).toBe(true);

    const rProgress = recordAimlessEvaluation(r3.nextState, true, 3);
    expect(rProgress.nextState.consecutiveAimless).toBe(0);
    expect(rProgress.nextState.isTriggered).toBe(false);
    expect(rProgress.nextState.totalAimless).toBe(3);
  });
});
