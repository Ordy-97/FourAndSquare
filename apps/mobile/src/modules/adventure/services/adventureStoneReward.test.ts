import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SANCTUARY_DATA,
  creditStones,
  type CreditChapterContext,
} from '../../sanctuary/index.js';
import { LocalLevelRepository } from './levelRepository.js';
import {
  computeAdventureLevelStonesGain,
  getChapterLevelStoneQuota,
  resolveLevelMaxStones,
} from './adventureStoneReward.js';

describe('adventureStoneReward — equitable level stone distribution', () => {
  it('balances level maxStones to exact chapter sanctuary tier cost across all 8 chapters', async () => {
    const chapters = await new LocalLevelRepository().getChapters();
    expect(chapters).toHaveLength(8);
    let totalMaxStones = 0;
    let totalSanctuaryCost = 0;

    for (const ch of chapters) {
      const levelSum = ch.levels.reduce((acc, lvl) => acc + resolveLevelMaxStones(lvl), 0);
      const tierSum = ch.sanctuary.tiers.reduce((acc, t) => acc + t.cost, 0);
      expect(levelSum).toBe(tierSum);
      totalMaxStones += levelSum;
      totalSanctuaryCost += tierSum;
    }
    expect(totalMaxStones).toBe(160);
    expect(totalSanctuaryCost).toBe(160);
  });

  it('caps stars fairly on 2-stone standard levels and rewards 3rd star on milestone/finale', () => {
    const std = { number: 1, maxStones: 2 };
    expect(computeAdventureLevelStonesGain({ level: std, prevStars: 0, bestStars: 1 })).toBe(1);
    expect(computeAdventureLevelStonesGain({ level: std, prevStars: 0, bestStars: 2 })).toBe(2);
    expect(computeAdventureLevelStonesGain({ level: std, prevStars: 0, bestStars: 3 })).toBe(2);
    expect(computeAdventureLevelStonesGain({ level: std, prevStars: 1, bestStars: 3 })).toBe(1);
    expect(computeAdventureLevelStonesGain({ level: std, prevStars: 2, bestStars: 3 })).toBe(0);

    const boss = { number: 6, maxStones: 3 };
    expect(computeAdventureLevelStonesGain({ level: boss, prevStars: 0, bestStars: 3 })).toBe(3);
    expect(computeAdventureLevelStonesGain({ level: boss, prevStars: 2, bestStars: 3 })).toBe(1);
    expect(getChapterLevelStoneQuota(10, 4)).toBe(3);
    expect(getChapterLevelStoneQuota(10, 9)).toBe(3);
  });

  it('completes chapter-1 and chapter-3 sanctuaries right on their final level with zero overflow', async () => {
    const chapters = await new LocalLevelRepository().getChapters();
    const ctx: CreditChapterContext = {
      chapters: chapters.map((ch) => ({
        id: ch.id,
        number: ch.number,
        unlocked: ch.number <= 3,
        sanctuary: ch.sanctuary,
      })),
      activeChapterId: 'chapter-1',
    };
    let state = DEFAULT_SANCTUARY_DATA;
    for (const chIdx of [0, 2]) {
      const ch = chapters[chIdx];
      if (!ch) throw new Error('Expected chapter');
      for (const lvl of ch.levels) {
        const gain = computeAdventureLevelStonesGain({ level: lvl, prevStars: 0, bestStars: 3 });
        const res = creditStones(
          state,
          { amount: gain, source: 'adventure', levelChapterId: ch.id, attemptId: `adv:${lvl.id}` },
          ctx,
        );
        state = res.nextState;
      }
      expect(state.progress[ch.id]).toEqual({ builtTiers: 4, stones: 0 });
    }
    expect(state.progress['chapter-2']).toBeUndefined();
    expect(state.reserve).toBe(0);
  });
});
