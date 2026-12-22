import { useEffect, useRef, useState } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
} from '../../../shared/lib/sessionPromptArbiter.js';
import {
  hasStartupSplashShown,
  isStartupSplashBypassedInDev,
} from '../../../shared/startup/startupSplashState.js';
import type { ChestItem } from '../model/index.js';
import { canClaimDailyGift, getOpeningChest, getUnannouncedReadyChest } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';

export type StartupRewardStep = 'none' | 'dailyGift' | 'chestReady';

export interface RewardsStartupState {
  readonly step: StartupRewardStep;
  readonly readyChest: ChestItem | null;
  readonly nextOpening: { readonly chest: ChestItem; readonly remainingMs: number } | null;
  readonly dismissDailyGift: () => void;
  readonly dismissChestReady: (chestId: string) => void;
}

function canStartSequence(enabled: boolean, isLoaded: boolean): boolean {
  if (!enabled || !isLoaded || !isFeatureEnabled('rewards')) return false;
  const splashDone = hasStartupSplashShown() || isStartupSplashBypassedInDev();
  return splashDone && !hasPromptShownInSession();
}

function resolveInitialStep(giftReady: boolean, unannounced: ChestItem | null): StartupRewardStep {
  if (giftReady) {
    recordSessionPrompt('dailyGift');
    return 'dailyGift';
  }
  if (unannounced) {
    recordSessionPrompt('chestReady');
    return 'chestReady';
  }
  return 'none';
}

export function useRewardsStartupSequence(enabled: boolean): RewardsStartupState {
  const isLoaded = useRewardsStore((s) => s.isLoaded);
  const dailyGift = useRewardsStore((s) => s.dailyGift);
  const chests = useRewardsStore((s) => s.chests);
  const markChestAnnounced = useRewardsStore((s) => s.markChestAnnounced);
  const [step, setStep] = useState<StartupRewardStep>('none');
  const [readyChest, setReadyChest] = useState<ChestItem | null>(null);
  const startedRef = useRef(false);
  const [giftPendingAfter, setGiftPendingAfter] = useState(false);

  useEffect(() => {
    if (startedRef.current || !canStartSequence(enabled, isLoaded)) return;
    const nowMs = getRewardsClock().now();
    const giftReady = canClaimDailyGift(dailyGift, nowMs);
    const unannounced = getUnannouncedReadyChest(chests, nowMs);
    const initial = resolveInitialStep(giftReady, unannounced);
    if (initial === 'none') return;
    startedRef.current = true;
    setReadyChest(unannounced);
    setGiftPendingAfter(giftReady && Boolean(unannounced));
    setStep(initial);
  }, [enabled, isLoaded, dailyGift, chests]);

  const dismissDailyGift = () => {
    if (giftPendingAfter && readyChest) {
      recordSessionPrompt('chestReady');
      setGiftPendingAfter(false);
      setStep('chestReady');
      return;
    }
    setStep('none');
  };
  const nextOpening = readyChest ? getOpeningChest(chests, getRewardsClock().now()) : null;
  const dismissChestReady = (chestId: string) => {
    void markChestAnnounced(chestId);
    setStep('none');
  };
  return { step, readyChest, nextOpening, dismissDailyGift, dismissChestReady };
}
