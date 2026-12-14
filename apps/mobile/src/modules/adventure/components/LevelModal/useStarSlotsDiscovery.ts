import { useCallback, useEffect, useRef } from 'react';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { getBoardAudio } from '../../../board/index.js';
import { DISCOVERY_TIMINGS, useDiscoveryStore } from '../../../discovery/index.js';
import { useSettingsStore } from '../../../settings/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { getLevelRepository } from '../../services/levelRepository.js';
import {
  detectLevelRuleVariants,
  getUnseenRuleVariantsForLevel,
} from '../../services/ruleVariants.js';
import { loadTutorialData } from '../../storage/tutorialStorage.js';

async function checkLevelOpensNewRule(
  level: AdventureLevel,
  completedLevels: Readonly<Record<string, unknown>>,
): Promise<boolean> {
  if (detectLevelRuleVariants(level).length === 0) return false;
  const [chapters, tut] = await Promise.all([
    getLevelRepository().getChapters(),
    loadTutorialData(),
  ]);
  return (
    getUnseenRuleVariantsForLevel({
      level,
      allLevels: chapters.flatMap((c) => c.levels),
      completedLevels,
      seenRuleVariants: tut.seenRuleVariants,
    }).length > 0
  );
}

async function triggerStarSlotsDiscovery(
  level: AdventureLevel,
  completedLevels: Readonly<Record<string, unknown>>,
): Promise<void> {
  const store = useDiscoveryStore.getState();
  await store.load();
  const opensNewRule = await checkLevelOpensNewRule(level, completedLevels);
  if (!opensNewRule) await store.enqueue('starSlots');
  await store.takeNext({
    surface: 'levelModal',
    opensNewObjectiveSheet: opensNewRule,
    eligibleIds: ['starSlots'],
  });
}

export function useStarSlotsDiscovery(
  level: AdventureLevel,
  open: boolean,
  completedLevels: Readonly<Record<string, unknown>>,
) {
  const haloActive = useDiscoveryStore((s) => open && s.activeDiscovery?.id === 'starSlots');
  const triggeredForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open || level.number < 3 || !level.config.starSlots) {
      triggeredForRef.current = null;
      return;
    }
    if (!isFeatureEnabled('discovery') || !isFeatureEnabled('motifs')) return;
    if (triggeredForRef.current === level.id) return;
    triggeredForRef.current = level.id;
    void triggerStarSlotsDiscovery(level, completedLevels);
  }, [open, level, completedLevels]);

  useEffect(() => {
    if (!haloActive) return;
    const audio = getBoardAudio();
    audio.stop?.('dialogOpen');
    if (useSettingsStore.getState().soundEnabled) {
      audio.stop?.('discoveryReveal');
      audio.play('discoveryReveal');
    }
    const timer = setTimeout(
      () => useDiscoveryStore.getState().dismissActive(),
      DISCOVERY_TIMINGS.starSlotsHaloMs,
    );
    return () => {
      clearTimeout(timer);
      audio.stop?.('discoveryReveal');
    };
  }, [haloActive]);

  const dismissHalo = useCallback(() => {
    useDiscoveryStore.getState().dismissActive();
  }, []);

  return { haloActive, dismissHalo };
}
