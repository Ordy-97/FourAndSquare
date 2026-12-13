import { describe, expect, it } from 'vitest';
import { LocalLevelRepository } from '../../adventure/index.js';
import {
  DEFAULT_SANCTUARY_DATA,
  applyReserveCatchup,
  consumeNextPendingBuild,
  creditStones,
  type CreditChapterContext,
} from '../index.js';

async function makeContext(unlockedUpTo = 3): Promise<CreditChapterContext> {
  const loaded = await new LocalLevelRepository().getChapters();
  const chapters = loaded.map((ch) => ({
    id: ch.id,
    number: ch.number,
    unlocked: ch.number <= unlockedUpTo,
    sanctuary: ch.sanctuary,
  }));
  return { chapters, activeChapterId: 'chapter-2' };
}

describe('sanctuaryCredits — pure creditStones & catchup', () => {
  it('credits adventure stones to the level chapter and crosses multiple tiers at once', async () => {
    const ctx = await makeContext(2);
    // Chapter 1 costs: 2, 3, 4, 5 -> 6 stones builds tiers 1 and 2 (cost 2 + 3 = 5) leaving 1 stone
    const res = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 6, source: 'adventure', levelChapterId: 'chapter-1', attemptId: 'att-1' },
      ctx,
    );

    expect(res.stonesCredited).toBe(6);
    expect(res.nextState.progress['chapter-1']).toEqual({ builtTiers: 2, stones: 1 });
    expect(res.builtTiers).toHaveLength(2);
    expect(res.nextState.pendingBuilds).toEqual([
      {
        chapterId: 'chapter-1',
        fromTier: 0,
        toTier: 2,
        rewardIds: ['frame_ch1_ink', 'grid_ch1_night'],
        stonesGained: 6,
      },
    ]);
  });

  it('overflows excess stones across unlocked chapters and includes tier-4 badge + accessory', async () => {
    const ctx = await makeContext(2);
    // 18 stones on chapter 1 -> builds all 4 tiers (cost 14) and overflows 4 stones into chapter 2 (cost 2 -> tier 1 + 2 left)
    const res = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 18, source: 'catchup', levelChapterId: 'chapter-1', attemptId: 'mig-1' },
      ctx,
    );

    expect(res.nextState.progress['chapter-1']).toEqual({ builtTiers: 4, stones: 0 });
    expect(res.nextState.progress['chapter-2']).toEqual({ builtTiers: 1, stones: 2 });
    expect(res.wentToReserve).toBe(0);
    expect(res.nextState.pendingBuilds).toHaveLength(2);
    expect(res.nextState.pendingBuilds[0]?.rewardIds).toContain('badge_ch1_observatoire');
    expect(res.nextState.pendingBuilds[0]?.rewardIds).toContain('acc_ch1_spyglass');
  });

  it('routes non-adventure stones to activeChapterId and pours surplus into reserve when all open chapters are finished', async () => {
    const ctx = await makeContext(1);
    const first = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 16, source: 'daily', attemptId: 'daily:2026-12-13' },
      { ...ctx, activeChapterId: 'chapter-1' },
    );

    expect(first.nextState.progress['chapter-1']).toEqual({ builtTiers: 4, stones: 0 });
    expect(first.wentToReserve).toBe(2);
    expect(first.nextState.reserve).toBe(2);

    const expandedCtx = await makeContext(2);
    const catchup = applyReserveCatchup(first.nextState, expandedCtx);
    expect(catchup.stonesCredited).toBe(2);
    expect(catchup.nextState.reserve).toBe(0);
    expect(catchup.nextState.progress['chapter-2']).toEqual({ builtTiers: 1, stones: 0 });
  });

  it('blocks stones for a locked chapter and ignores duplicate attemptId', async () => {
    const ctx = await makeContext(1);
    const blocked = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 3, source: 'adventure', levelChapterId: 'chapter-2', attemptId: 'att-locked' },
      ctx,
    );
    expect(blocked.stonesCredited).toBe(0);

    const paid = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 2, source: 'carnet', attemptId: 'carnet:fork:t1' },
      { ...ctx, activeChapterId: 'chapter-1' },
    );
    const duplicate = creditStones(
      paid.nextState,
      { amount: 2, source: 'carnet', attemptId: 'carnet:fork:t1' },
      { ...ctx, activeChapterId: 'chapter-1' },
    );
    expect(duplicate.alreadyCredited).toBe(true);
    expect(duplicate.stonesCredited).toBe(0);
  });

  it('consumes pendingBuilds queue and increments buildsWatched only when not skipped', async () => {
    const ctx = await makeContext(1);
    const built = creditStones(
      DEFAULT_SANCTUARY_DATA,
      { amount: 5, source: 'adventure', levelChapterId: 'chapter-1', attemptId: 'att-2' },
      ctx,
    );
    const skipped = consumeNextPendingBuild(built.nextState, { skipped: true });
    expect(skipped.pendingBuilds).toEqual([]);
    expect(skipped.buildsWatched).toBe(0);
    expect(skipped.lastBuild?.toTier).toBe(2);

    const watched = consumeNextPendingBuild(built.nextState, { skipped: false });
    expect(watched.buildsWatched).toBe(1);
  });
});
