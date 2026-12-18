// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetAnalyticsQueueForTest } from '../../../services/analyticsService.js';
import { supabase } from '../../../services/supabaseClient.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { createMemoryStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import {
  createMotifsService,
  DEFAULT_MOTIFS_DATA,
  hasAnyDiscoveredMotif,
  MOTIFS_SCHEMA_VERSION,
  MOTIFS_STORAGE_KEY,
  motifsDataSchema,
  setMotifsStoragePort,
  useMotifsStore,
} from '../index.js';

function makeService(nowMs = 1_700_000_000_000) {
  const memory = createMemoryStorage();
  const storage = createVersionedStorage({
    key: MOTIFS_STORAGE_KEY,
    storage: memory,
    currentVersion: MOTIFS_SCHEMA_VERSION,
    schema: motifsDataSchema,
    defaultData: DEFAULT_MOTIFS_DATA,
  });
  return {
    memory,
    service: createMotifsService({ storage, clock: { now: () => nowMs } }),
  };
}

describe('motifsService and store', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetAnalyticsQueueForTest();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('leaves storage untouched when motifs flag is false', async () => {
    const memory = createMemoryStorage();
    setMotifsStoragePort(memory);
    await useMotifsStore.getState().load();
    await useMotifsStore
      .getState()
      .recordMatchMotifs([{ motifId: 'fork', count: 1 }], 'att-disabled');

    expect(await memory.getItem(MOTIFS_STORAGE_KEY)).toBeNull();
  });

  it('records each motif once per match, reaches bronze/silver/gold, and skips duplicate attemptIds', async () => {
    setFeatureFlagOverride('motifs', true);
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    const { service } = makeService(12345);

    const r1 = await service.recordGameMotifs([{ motifId: 'nested', count: 3 }], 'att-1', {
      levelId: 'level-5',
      mode: 'adventure',
    });
    expect(r1.alreadyCredited).toBe(false);
    expect(r1.nextState.counts.nested).toBe(1);
    expect(r1.nextState.tier.nested).toBe(1);
    expect(r1.tierUps).toEqual([{ motifId: 'nested', fromTier: 0, toTier: 1 }]);
    expect(hasAnyDiscoveredMotif(r1.nextState)).toBe(true);

    const dup = await service.recordGameMotifs([{ motifId: 'nested', count: 1 }], 'att-1');
    expect(dup.alreadyCredited).toBe(true);
    expect(dup.nextState.counts.nested).toBe(1);

    for (let i = 2; i <= 5; i += 1) {
      await service.recordGameMotifs([{ motifId: 'nested', count: 1 }], `att-${i}`);
    }
    expect((await service.load()).tier.nested).toBe(2);

    for (let i = 6; i <= 15; i += 1) {
      await service.recordGameMotifs([{ motifId: 'nested', count: 1 }], `att-${i}`);
    }
    const final = await service.load();
    expect(final.counts.nested).toBe(15);
    expect(final.tier.nested).toBe(3);

    await new Promise((r) => setTimeout(r, 40));
    expect(mockInsert).toHaveBeenCalled();
  });
});
