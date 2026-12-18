import { useCallback, useEffect, useRef } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { releaseOverlaySlot, requestOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import { getBoardAudio } from '../../board/index.js';
import { useDiscoveryStore, type DiscoveryId } from '../../discovery/index.js';
import {
  getSanctuaryChapterContext,
  hasPendingChapterReserve,
  useSanctuaryStore,
} from '../../sanctuary/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import {
  detectLevelRuleVariants,
  getUnseenRuleVariantsForLevel,
} from '../services/ruleVariants.js';
import { loadTutorialData } from '../storage/tutorialStorage.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

const NON_MAP_OVERLAY_IDS = new Set<DiscoveryId>(['firstTier', 'starSlots', 'rectGrid']);

function playDiscoveryChime(): void {
  const audio = getBoardAudio();
  audio.stop?.('discoveryReveal');
  if (useSettingsStore.getState().soundEnabled) audio.play('discoveryReveal');
}

async function checksActiveLevelNewRule(params: {
  readonly activeLevel: AdventureLevel | null;
  readonly allLevels: readonly AdventureLevel[];
  readonly completedLevels: Readonly<Record<string, unknown>>;
}): Promise<boolean> {
  if (!params.activeLevel || detectLevelRuleVariants(params.activeLevel).length === 0) return false;
  const tut = await loadTutorialData();
  return (
    getUnseenRuleVariantsForLevel({
      level: params.activeLevel,
      allLevels: params.allLevels,
      completedLevels: params.completedLevels,
      seenRuleVariants: tut.seenRuleVariants,
    }).length > 0
  );
}

async function runMapOpenDiscovery(params: {
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly activeLevel: AdventureLevel | null;
  readonly completedLevels: Readonly<Record<string, unknown>>;
}): Promise<void> {
  const store = useDiscoveryStore.getState();
  await store.load();
  if (isFeatureEnabled('sanctuaries') && params.chapters[0]) {
    await store.enqueue('sanctuaryGhost', {
      chapterId: params.chapters[0].id,
      chapterNumber: params.chapters[0].number,
    });
  }
  const opensNewRule = await checksActiveLevelNewRule(params);
  await store.takeNext({ surface: 'map', opensNewObjectiveSheet: opensNewRule });
}

function canRunDiscoveryCheck(isReady: boolean, loaded: boolean, hasReserve: boolean): boolean {
  if (!isReady || !isFeatureEnabled('discovery')) return false;
  return !isFeatureEnabled('sanctuaries') || (loaded && !hasReserve);
}

function useDiscoveryTriggerEffect(params: {
  readonly isReady: boolean;
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly activeLevel: AdventureLevel | null;
  readonly completedLevels: Readonly<Record<string, unknown>>;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
}) {
  const sanctuaryLoaded = useSanctuaryStore((s) => s.isLoaded);
  const reserve = useSanctuaryStore((s) => s.reserve);
  const chapterReserves = useSanctuaryStore((s) => s.chapterReserves);
  const lastSeqRef = useRef<string | null>(null);
  const mapCheckedRef = useRef(false);

  useEffect(() => {
    const hasReserve = hasPendingChapterReserve(
      { reserve, chapterReserves },
      getSanctuaryChapterContext(),
    );
    if (!canRunDiscoveryCheck(params.isReady, sanctuaryLoaded, hasReserve)) return;
    const isEndGame = params.phase === 'objective' || params.phase === 'done';
    const seqId = params.context?.sequenceId;
    if (isEndGame && seqId) {
      if (lastSeqRef.current === seqId) return;
      lastSeqRef.current = seqId;
      void useDiscoveryStore.getState().takeNext({
        surface: 'endGame',
        endGameId: seqId,
        opensNewObjectiveSheet: Boolean(params.context?.openedNewObjective),
      });
      return;
    }
    if (params.phase !== 'idle' || mapCheckedRef.current) return;
    mapCheckedRef.current = true;
    void runMapOpenDiscovery(params);
  }, [params, sanctuaryLoaded, reserve, chapterReserves]);
}

function useDiscoverySlotBridge(activeId: DiscoveryId | undefined) {
  const isMapOverlay = Boolean(activeId && !NON_MAP_OVERLAY_IDS.has(activeId));
  const lastChimedRef = useRef<DiscoveryId | undefined>(undefined);
  useEffect(() => {
    if (!isMapOverlay) {
      lastChimedRef.current = undefined;
      releaseOverlaySlot('discovery');
      return;
    }
    if (lastChimedRef.current !== activeId) {
      lastChimedRef.current = activeId;
      playDiscoveryChime();
    }
    const releaseSlot = requestOverlaySlot('discovery', () => undefined);
    return () => {
      getBoardAudio().stop?.('discoveryReveal');
      releaseSlot();
    };
  }, [isMapOverlay, activeId]);
}

export function useMapDiscoveryCoordinator(params: {
  readonly isReady: boolean;
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly activeLevel: AdventureLevel | null;
  readonly completedLevels: Readonly<Record<string, unknown>>;
}) {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const activeDiscovery = useDiscoveryStore((s) => s.activeDiscovery);
  const dismissActive = useDiscoveryStore((s) => s.dismissActive);

  useDiscoveryTriggerEffect({ ...params, phase, context });
  useDiscoverySlotBridge(activeDiscovery?.id);

  const dismiss = useCallback(() => {
    dismissActive();
    releaseOverlaySlot('discovery');
  }, [dismissActive]);

  const mapDiscovery =
    activeDiscovery && !NON_MAP_OVERLAY_IDS.has(activeDiscovery.id) ? activeDiscovery : null;

  return { mapDiscovery, skip: dismiss, complete: dismiss };
}
