// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { resetSessionPrompts } from '../../../shared/lib/sessionPromptArbiter.js';
import { useAccountStore } from '../../account/index.js';
import { getCosmeticsService, setCosmeticsStoragePort } from '../../cosmetics/index.js';
import { resetDiscoveryServiceForTest, setDiscoveryStoragePort } from '../../discovery/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { DEFAULT_LEAGUE_LOCAL_DATA, type LeagueDashboard } from '../model/schema.js';
import type { LeaguePort } from './leaguePort.js';
import { enqueueLeagueItem, flushLeagueQueue } from './leagueQueueService.js';
import { applyDashboardPostEffects } from './leagueSyncService.js';

function makeDashboard(overrides: Partial<LeagueDashboard> = {}): LeagueDashboard {
  return {
    division: 'segment',
    unlockedDivisions: ['point', 'segment'],
    hasPlayedWeek: true,
    serverNow: '2026-12-21T08:00:00Z',
    week: {
      weekKey: '2026-W52',
      startsAt: '2026-12-20T23:00:00Z',
      endsAt: '2026-12-27T23:00:00Z',
    },
    group: null,
    friendsLeaderboard: [],
    pendingResult: {
      memberId: 'mem-1',
      weekKey: '2026-W51',
      division: 'point',
      nextDivision: 'segment',
      finalRank: 1,
      outcome: 'promoted',
      rewardCoins: 150,
      rewardCosmeticIds: ['frame_league_segment'],
    },
    ...overrides,
  };
}

describe('leagueQueueService & leagueSyncService', () => {
  beforeEach(async () => {
    const mem = createMemoryStorage();
    setEconomyStoragePort(mem);
    setCosmeticsStoragePort(mem);
    setDiscoveryStoragePort(mem);
    resetDiscoveryServiceForTest();
    resetSessionPrompts();
    resetFeatureFlagOverrides();
    setFeatureFlagOverride('account', true);
    setFeatureFlagOverride('league', true);
    setFeatureFlagOverride('discovery', true);
    await useEconomyStore.getState().reset();
    useSanctuaryStore.setState({ progress: { 'chapter-1': { builtTiers: 1, stones: 2 } } });
    useAccountStore.setState({
      status: 'anonymous',
      session: { userId: 'u1', isAnonymous: true, linkedProvider: null, email: null },
      activeReminder: null,
    });
  });

  it('drops closed-week items and keeps network-failed items in queue', async () => {
    const q0 = enqueueLeagueItem([], {
      clientEventId: 'old:1',
      actionType: 'adventure_win',
      weekKey: '2026-W50',
      roomId: null,
      createdAtMs: 1,
    });
    const q1 = enqueueLeagueItem(q0, {
      clientEventId: 'cur:1',
      actionType: 'daily_win',
      weekKey: '2026-W51',
      roomId: null,
      createdAtMs: 2,
    });
    const port: LeaguePort = {
      submitEvent: vi.fn().mockResolvedValue({ ok: false, reason: 'network_error' }),
      fetchDashboard: vi.fn().mockResolvedValue(null),
      acknowledgeResult: vi.fn().mockResolvedValue(true),
    };
    const res = await flushLeagueQueue(q1, port, '2026-W51');
    expect(res.remainingQueue).toHaveLength(1);
    expect(res.remainingQueue[0]?.clientEventId).toBe('cur:1');
  });

  it('persists coins & cosmetics once before display and triggers promotion reminder', async () => {
    const startCoins = useEconomyStore.getState().coins;
    const dashboard = makeDashboard();
    const afterFirst = await applyDashboardPostEffects(DEFAULT_LEAGUE_LOCAL_DATA, dashboard, null);
    expect(useEconomyStore.getState().coins).toBe(startCoins + 150);
    const owned = await getCosmeticsService().listOwned('frame');
    expect(owned.some((o) => o.item.id === 'frame_league_segment')).toBe(true);
    expect(useAccountStore.getState().activeReminder).toBe('leaguePromotion');

    await applyDashboardPostEffects(afterFirst, dashboard, null);
    expect(useEconomyStore.getState().coins).toBe(startCoins + 150);
  });
});
