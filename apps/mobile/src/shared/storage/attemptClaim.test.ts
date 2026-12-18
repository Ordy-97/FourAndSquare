import { describe, expect, it, vi } from 'vitest';
import {
  MAX_CREDITED_ATTEMPT_IDS,
  hasClaimedAttempt,
  persistBeforeAnimate,
  recordClaimedAttempt,
} from './attemptClaim.js';

describe('attemptClaim', () => {
  it('checks claimed attempts accurately', () => {
    expect(hasClaimedAttempt(['a1', 'a2'], 'a1')).toBe(true);
    expect(hasClaimedAttempt(['a1', 'a2'], 'a3')).toBe(false);
    expect(hasClaimedAttempt(['a1'], '')).toBe(false);
  });

  it('records attempt ids immutably without duplicates and caps length', () => {
    const original = ['a1', 'a2'];
    const added = recordClaimedAttempt(original, 'a3');
    expect(added).toEqual(['a1', 'a2', 'a3']);
    expect(original).toEqual(['a1', 'a2']);

    const duplicate = recordClaimedAttempt(added, 'a2');
    expect(duplicate).toEqual(['a1', 'a2', 'a3']);
    expect(duplicate).not.toBe(added);

    const capped = recordClaimedAttempt(['x1', 'x2', 'x3'], 'x4', 3);
    expect(capped).toEqual(['x2', 'x3', 'x4']);
    expect(MAX_CREDITED_ATTEMPT_IDS).toBe(200);
  });

  it('awaits persist strictly before starting animate', async () => {
    const order: string[] = [];
    const result = await persistBeforeAnimate(
      async () => {
        await Promise.resolve();
        order.push('persist');
        return { stones: 2 };
      },
      async (res) => {
        order.push(`animate:${res.stones}`);
        await Promise.resolve();
      },
    );

    expect(result).toEqual({ stones: 2 });
    expect(order).toEqual(['persist', 'animate:2']);
  });

  it('still returns persisted result if animate throws', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const result = await persistBeforeAnimate(
      async () => 'saved',
      async () => {
        throw new Error('Interrupted by app background');
      },
    );

    expect(result).toBe('saved');
    expect(warnSpy).toHaveBeenCalledTimes(1);
    warnSpy.mockRestore();
  });
});
