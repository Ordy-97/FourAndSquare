import { beforeEach, describe, expect, it, vi } from 'vitest';
import { analyticsService } from '../../../services/analyticsService.js';
import type { FeatureFlagName } from '../../../shared/config/index.js';
import { frDiscovery } from '../../../shared/i18n/locales/fr/discovery.js';
import { enDiscovery } from '../../../shared/i18n/locales/en/discovery.js';
import { frMotifs } from '../../../shared/i18n/locales/fr/motifs.js';
import { enMotifs } from '../../../shared/i18n/locales/en/motifs.js';
import {
  hasPromptShownInSession,
  resetSessionPrompts,
} from '../../../shared/lib/sessionPromptArbiter.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { createVersionedStorage } from '../../../shared/storage/index.js';
import { DISCOVERY_MAX_LABEL_WORDS } from '../config/discoveryConfig.js';
import {
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_STORAGE_KEY,
  createInitialDiscoveryData,
  discoveryDataSchema,
  type DiscoveryData,
} from '../model/schema.js';
import { createDiscoveryService } from './discoveryService.js';

function createTestStorage() {
  return createVersionedStorage<DiscoveryData>({
    storage: createMemoryStorage(),
    key: DISCOVERY_STORAGE_KEY,
    currentVersion: DISCOVERY_SCHEMA_VERSION,
    schema: discoveryDataSchema,
    defaultData: createInitialDiscoveryData(),
  });
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('discoveryService & acceptance criteria', () => {
  const allOn = (flag: FeatureFlagName) =>
    flag === 'discovery' || flag === 'sanctuaries' || flag === 'motifs';

  beforeEach(() => {
    resetSessionPrompts();
    vi.restoreAllMocks();
  });

  it('persists seen and queue without persisting session counters and coordinates with sessionPromptArbiter', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => undefined);
    const storage = createTestStorage();
    let now = 5000;
    const svc = createDiscoveryService({
      storage,
      clock: { now: () => now },
      isFlagEnabled: allOn,
    });

    await svc.enqueueDiscovery('firstStone', { chapterId: 'chapter-1', chapterNumber: 1 });
    await svc.enqueueDiscovery('firstMotif', { motifId: 'fork' });
    const first = await svc.takeNextDiscovery({ surface: 'endGame', endGameId: 'g1' });
    expect(first.next?.id).toBe('firstStone');
    expect(svc.getSessionState().shownThisSession).toBe(1);
    expect(hasPromptShownInSession('push')).toBe(true);
    expect(hasPromptShownInSession('bossSurvey')).toBe(true);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'discovery_shown',
      properties: { discovery_id: 'firstStone' },
    });

    // Reloading in a fresh service instance simulates a new session: queue & seen persist, shownThisSession resets
    now = 9000;
    const nextSessionSvc = createDiscoveryService({
      storage,
      clock: { now: () => now },
      isFlagEnabled: allOn,
    });
    expect(nextSessionSvc.getSessionState().shownThisSession).toBe(0);
    const loaded = await nextSessionSvc.load();
    expect(loaded.seen.firstStone).toBe(5000);
    expect(loaded.queue).toEqual(['firstMotif']);
  });

  it('ensures every discovery i18n text and motif label contains at most 4 words', () => {
    const texts = [
      ...Object.values(frDiscovery),
      ...Object.values(enDiscovery),
      ...Object.values(frMotifs.names),
      ...Object.values(enMotifs.names),
    ];
    for (const label of texts) {
      expect(countWords(label), `Label too long: "${label}"`).toBeLessThanOrEqual(
        DISCOVERY_MAX_LABEL_WORDS,
      );
    }
  });
});
