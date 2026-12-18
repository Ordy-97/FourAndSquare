// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEVICE_ID_STORAGE_KEY } from '../shared/device/index.js';
import {
  flush,
  optOut,
  resetAnalyticsQueueForTest,
  track,
  type EventName,
} from './analyticsService.js';
import { supabase } from './supabaseClient.js';

const FOUNDATION_EVENTS: readonly { eventName: EventName; properties: Record<string, unknown> }[] =
  [
    {
      eventName: 'motif_completed',
      properties: { motif_id: 'nested', tier: 1, level_id: 3, mode: 'adventure' },
    },
    { eventName: 'star_slot_earned', properties: { level_id: 3, slot: 'motif' } },
    {
      eventName: 'stones_earned',
      properties: { amount: 2, source: 'adventure', chapter_id: 'chapter-1' },
    },
    {
      eventName: 'sanctuary_tier_built',
      properties: { chapter_id: 'chapter-1', tier: 1, trigger: 'auto' },
    },
    {
      eventName: 'build_sequence_skipped',
      properties: { chapter_id: 'chapter-1', tier: 1, elapsed_ms: 420 },
    },
    { eventName: 'sanctuary_opened', properties: { chapter_id: 'chapter-1', from: 'map' } },
    { eventName: 'discovery_shown', properties: { discovery_id: 'firstStone' } },
    { eventName: 'daily_streak_freeze_used', properties: { streak_days: 7 } },
    {
      eventName: 'online_terrain_selected',
      properties: { terrain_id: 'classic', rows: 6, cols: 6, square_sizes: null },
    },
    { eventName: 'account_link_prompted', properties: { moment: 'chapter1', provider: 'google' } },
    { eventName: 'account_linked', properties: { moment: 'chapter1', provider: 'google' } },
    {
      eventName: 'account_link_failed',
      properties: { moment: 'chapter1', provider: 'google', reason: 'cancelled' },
    },
    { eventName: 'league_week_joined', properties: { division: 'point' } },
    {
      eventName: 'league_week_result',
      properties: { division: 'point', rank: 2, outcome: 'promoted' },
    },
    { eventName: 'expedition_stage_completed', properties: { expedition_id: 'exp-1', stage: 1 } },
    { eventName: 'expedition_completed', properties: { expedition_id: 'exp-1' } },
    {
      eventName: 'cosmetic_granted',
      properties: { item_id: 'frame-ch1', type: 'frame', source: 'sanctuary:chapter-1:tier-1' },
    },
    {
      eventName: 'cosmetic_equipped',
      properties: { item_id: 'frame-ch1', type: 'frame', source: 'frame' },
    },
    { eventName: 'migration_failed', properties: { key: 'fourandsquare_economy_v1' } },
  ];

describe('analyticsFoundationEvents', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetAnalyticsQueueForTest();
    vi.restoreAllMocks();
  });

  it('tracks all 19 L0-L9 events with device_id and platform', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    for (const entry of FOUNDATION_EVENTS) {
      track(entry);
    }
    await new Promise((r) => setTimeout(r, 40));

    const deviceId = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    expect(deviceId).toBeTruthy();
    expect(mockInsert).toHaveBeenCalledTimes(1);
    const inserted = mockInsert.mock.calls[0]?.[0] as Array<Record<string, unknown>>;
    expect(inserted).toHaveLength(19);
    for (const row of inserted) {
      expect(row.device_id).toBe(deviceId);
      expect(row.platform).toBe('web');
    }
  });

  it('sends nothing and creates no device_id when analytics_opt_out is active', async () => {
    optOut();
    const mockFrom = vi.spyOn(supabase, 'from');
    for (const entry of FOUNDATION_EVENTS) {
      track(entry);
    }
    await flush();

    expect(mockFrom).not.toHaveBeenCalled();
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBeNull();
  });
});
