import { useEffect, useState } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { OpenedChestResult } from '../model/index.js';
import { useRewardsStore } from '../store/index.js';
import { prefersReducedMotion } from './RewardCoinFlightLayer.js';

export type OpenStage = 'idle' | 'shaking' | 'burst' | 'revealing' | 'summary';

function playRewardSound(): void {
  if (useSettingsStore.getState().soundEnabled) getBoardAudio().play('tierReward');
}

export interface StageTimerOptions {
  readonly stage: OpenStage;
  readonly revealIndex: number;
  readonly entriesLength: number;
  readonly setStage: (s: OpenStage) => void;
  readonly advanceReveal: () => void;
}

function useStageTimers(opts: StageTimerOptions): void {
  const { stage, revealIndex, entriesLength, setStage, advanceReveal } = opts;
  useEffect(() => {
    if (stage === 'shaking') {
      const id = window.setTimeout(() => {
        void capacitorHapticsPort.impact('medium');
        playRewardSound();
        setStage('burst');
      }, 650);
      return () => window.clearTimeout(id);
    }
    if (stage === 'burst') {
      const id = window.setTimeout(
        () => setStage(entriesLength > 0 ? 'revealing' : 'summary'),
        420,
      );
      return () => window.clearTimeout(id);
    }
    if (stage === 'revealing' && entriesLength > 0) {
      const id = window.setTimeout(advanceReveal, 1200);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [stage, revealIndex, entriesLength, setStage, advanceReveal]);
}

export function useChestOpenFlow(chestId: string) {
  const chests = useRewardsStore((s) => s.chests);
  const openChest = useRewardsStore((s) => s.openChest);
  const existing = chests.recentOpenedResults.find((r) => r.chestId === chestId) ?? null;
  const activeChest = chests.slots.find((c) => c.id === chestId) ?? null;
  const [result, setResult] = useState<OpenedChestResult | null>(existing);
  const [stage, setStage] = useState<OpenStage>(existing ? 'summary' : 'idle');
  const [revealIndex, setRevealIndex] = useState(0);

  const advanceReveal = (count: number) => {
    if (revealIndex + 1 < count) setRevealIndex((i) => i + 1);
    else setStage('summary');
  };

  const handleTapChest = () => {
    if (stage !== 'idle' || !chestId) return;
    void openChest(chestId).then((opened) => {
      if (!opened) return;
      setResult(opened);
      if (prefersReducedMotion()) {
        setStage('summary');
        return;
      }
      void capacitorHapticsPort.impact('light');
      setStage('shaking');
    });
  };

  return {
    chests,
    activeChest,
    result,
    stage,
    revealIndex,
    setStage,
    advanceReveal,
    handleTapChest,
  };
}

export { useStageTimers };
