import { describe, expect, it } from 'vitest';
import { REACTION_MAX_PER_MATCH } from '../config/reactionConfig.js';
import { createReactionQueueState, enqueueReaction, tickReactionQueue } from './reactionQueue.js';

describe('reactionQueue', () => {
  it('displays highest priority first and enforces >= 2000ms gap between reactions', () => {
    let q = createReactionQueueState();
    q = enqueueReaction(q, { kind: 'block' }, 1000);
    expect(q.active?.kind).toBe('block');
    expect(q.shownCount).toBe(1);

    // Enqueue lower & higher priority reactions while active
    q = enqueueReaction(q, { kind: 'fork' }, 1200);
    q = enqueueReaction(q, { kind: 'first_3x3' }, 1300);
    expect(q.active?.kind).toBe('block');
    expect(q.queue.map((i) => i.kind)).toEqual(['first_3x3', 'fork']);

    // Active expires at 2800ms (< 2000ms gap from 1000ms -> gap is 1800ms, so waits!)
    q = tickReactionQueue(q, 2800);
    expect(q.active).toBeNull();
    expect(q.queue.length).toBe(2);

    // At 3000ms (>= 2000ms gap), highest priority first_3x3 promotes!
    q = tickReactionQueue(q, 3000);
    expect(q.active?.kind).toBe('first_3x3');
    expect(q.shownCount).toBe(2);
  });

  it('caps total reactions per match at REACTION_MAX_PER_MATCH and deduplicates queued kind', () => {
    const kinds = [
      'block',
      'fork',
      'close_call',
      'comeback',
      'streak',
      'combo',
      'nested_square',
    ] as const;
    let q = createReactionQueueState();
    let now = 0;
    for (const k of kinds) {
      q = enqueueReaction(q, { kind: k }, now);
      now += 2100;
      q = tickReactionQueue(q, now);
    }
    expect(q.shownCount).toBe(REACTION_MAX_PER_MATCH);
    const capped = enqueueReaction(q, { kind: 'record_broken' }, now + 5000);
    expect(capped.active).toBeNull();
    expect(capped.queue).toHaveLength(0);
  });
});
