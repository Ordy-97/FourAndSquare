// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetAnalyticsQueueForTest } from '../../../services/analyticsService.js';
import { supabase } from '../../../services/supabaseClient.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { createMemoryStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import {
  COSMETICS_SCHEMA_VERSION,
  COSMETICS_STORAGE_KEY,
  cosmeticsDataSchema,
  createCosmeticsService,
  DEFAULT_COSMETICS_DATA,
  getCosmeticCatalog,
  parseCosmeticCatalog,
  type CosmeticCatalogItem,
} from '../index.js';

const TEST_CATALOG: readonly CosmeticCatalogItem[] = parseCosmeticCatalog([
  {
    id: 'frame-ch1',
    type: 'frame',
    rarity: 'rare',
    nameKey: 'cosmetics.items.frameCh1',
    asset: 'frames/ch1.svg',
    source: 'sanctuary:chapter-1:tier-1',
  },
  {
    id: 'badge-1',
    type: 'badge',
    rarity: 'common',
    nameKey: 'cosmetics.items.badge1',
    asset: 'badges/b1.svg',
    source: 'motif:nested:gold',
  },
]);

function makeService(nowMs = 1_700_000_000_000) {
  const memory = createMemoryStorage();
  const storage = createVersionedStorage({
    key: COSMETICS_STORAGE_KEY,
    storage: memory,
    currentVersion: COSMETICS_SCHEMA_VERSION,
    schema: cosmeticsDataSchema,
    defaultData: DEFAULT_COSMETICS_DATA,
  });
  let currentNow = nowMs;
  const service = createCosmeticsService({
    storage,
    clock: { now: () => currentNow },
    catalog: TEST_CATALOG,
  });
  return {
    service,
    memory,
    setNow: (next: number) => {
      currentNow = next;
    },
  };
}

describe('cosmeticsService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetAnalyticsQueueForTest();
    vi.restoreAllMocks();
  });

  it('parses catalog via Zod and writes nothing when cosmetics and sanctuaries flags are off', async () => {
    expect(isFeatureEnabled('cosmetics')).toBe(false);
    expect(isFeatureEnabled('sanctuaries')).toBe(false);
    expect(getCosmeticCatalog()).toHaveLength(47);
    const { service, memory } = makeService();
    expect(await service.listOwned()).toEqual([]);
    expect(await memory.getItem(COSMETICS_STORAGE_KEY)).toBeNull();
  });

  it('grantCosmetic is idempotent, rejects unknown items, and emits analytics once', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    const { service, memory, setNow } = makeService(1000);

    const unknown = await service.grantCosmetic('missing-id', 'test');
    expect(unknown.ok).toBe(false);
    expect(await memory.getItem(COSMETICS_STORAGE_KEY)).toBeNull();

    const first = await service.grantCosmetic('frame-ch1', 'sanctuary:chapter-1:tier-1');
    expect(first).toMatchObject({ ok: true, isNew: true });

    setNow(5000);
    const second = await service.grantCosmetic('frame-ch1', 'duplicate-source');
    expect(second).toMatchObject({ ok: true, isNew: false });
    expect(second.state.owned['frame-ch1']).toEqual({
      at: 1000,
      source: 'sanctuary:chapter-1:tier-1',
    });

    await new Promise((r) => setTimeout(r, 40));
    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        event_name: 'cosmetic_granted',
        properties: expect.objectContaining({
          item_id: 'frame-ch1',
          type: 'frame',
          source: 'sanctuary:chapter-1:tier-1',
        }),
      }),
    );
  });

  it('persists equip and unequip and refuses unowned items', async () => {
    const { service } = makeService();
    const unowned = await service.equip('frame', 'frame-ch1');
    expect(unowned.ok).toBe(false);
    if (!unowned.ok) expect(unowned.reason).toBe('not_owned');

    await service.grantCosmetic('frame-ch1', 'test');
    const equipped = await service.equip('frame', 'frame-ch1');
    expect(equipped.ok).toBe(true);
    expect((await service.load()).equipped.frame).toBe('frame-ch1');

    await service.unequip('frame');
    expect((await service.load()).equipped.frame).toBeNull();
    expect((await service.listOwned()).map((x) => x.item.id)).toEqual(['frame-ch1']);
  });
});
