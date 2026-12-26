import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useEconomyStore, type VictoryRewardContext } from '../../economy/index.js';
import { useAds } from '../hooks/useAds.js';
import {
  defaultPlacementForKind,
  grantRewardForKind,
  isRewardAlreadyClaimed,
  resolveRewardedButtonState,
  toGateKind,
  trackRewardedAdEvent,
  type RewardedAdAnalyticsPayload,
  type RewardedAdOutcome,
  type RewardedButtonKind,
  type RewardedButtonState,
} from '../services/rewardedAdService.js';
import { getAdsClock } from '../storage/adsStorage.js';

export interface UseRewardedAdButtonInput {
  readonly kind: RewardedButtonKind;
  readonly placement?: string;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly victoryContext?: VictoryRewardContext;
  readonly chapterNumber?: number;
  readonly disabled?: boolean;
  readonly onRewarded?: (outcome: RewardedAdOutcome, rect: DOMRect | null) => void;
}

export interface UseRewardedAdButtonResult {
  readonly buttonState: RewardedButtonState;
  readonly dismissedMessage: boolean;
  readonly isBusy: boolean;
  readonly handleClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

function useOfferAnalyticsEffect(
  buttonState: RewardedButtonState,
  offerKey: string,
  payload: RewardedAdAnalyticsPayload,
): void {
  const offeredKeyRef = useRef<string | null>(null);
  const unavailableKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (buttonState === 'ready' && offeredKeyRef.current !== offerKey) {
      offeredKeyRef.current = offerKey;
      trackRewardedAdEvent('ad_rewarded_offered', payload);
    } else if (buttonState === 'unavailable' && unavailableKeyRef.current !== offerKey) {
      unavailableKeyRef.current = offerKey;
      trackRewardedAdEvent('ad_rewarded_unavailable', payload);
    }
  }, [buttonState, offerKey, payload]);
}

async function runWatchAndGrant(
  ads: ReturnType<typeof useAds>,
  input: UseRewardedAdButtonInput,
  meta: RewardedAdAnalyticsPayload,
  rect: DOMRect | null,
): Promise<'rewarded' | 'dismissed' | 'other'> {
  const res = await ads.watchRewarded({
    gateKind: toGateKind(input.kind),
    placement: meta.placement,
    onStarted: () => trackRewardedAdEvent('ad_rewarded_started', meta),
  });
  if (res.status === 'rewarded') {
    trackRewardedAdEvent('ad_rewarded_completed', meta);
    const outcome = await grantRewardForKind(input);
    input.onRewarded?.(outcome, rect);
    return 'rewarded';
  }
  if (res.status === 'dismissed') {
    trackRewardedAdEvent('ad_rewarded_dismissed', meta);
    return 'dismissed';
  }
  if (res.status === 'unavailable') trackRewardedAdEvent('ad_rewarded_unavailable', meta);
  return 'other';
}

function computeButtonState(
  ads: ReturnType<typeof useAds>,
  input: UseRewardedAdButtonInput,
  claimed: ReturnType<typeof useEconomyStore.getState>['adRewardsClaimed'],
  localLoading: boolean,
): RewardedButtonState {
  const alreadyUsed = isRewardAlreadyClaimed(input.kind, claimed, {
    resultId: input.resultId,
    chapterNumber: input.chapterNumber,
  });
  return resolveRewardedButtonState({
    kind: input.kind,
    isAvailable: ads.isAvailable,
    isUnlocked: ads.isUnlocked,
    alreadyUsed,
    adsState: ads.adsState,
    nowMs: getAdsClock().now(),
    canRequestAds: ads.canRequestAds,
    isLoading: localLoading || ads.rewardedLoading,
    isShowing: ads.rewardedShowing,
    isUnavailable: ads.rewardedUnavailable,
  });
}

export function useRewardedAdButton(input: UseRewardedAdButtonInput): UseRewardedAdButtonResult {
  const ads = useAds();
  const claimed = useEconomyStore((s) => s.adRewardsClaimed);
  const clickLockRef = useRef(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [dismissedMessage, setDismissedMessage] = useState(false);
  const placement = input.placement ?? defaultPlacementForKind(input.kind);
  const offerKey = `${placement}:${input.kind}:${input.resultId ?? ''}:${input.chapterNumber ?? ''}`;
  const buttonState = computeButtonState(ads, input, claimed, localLoading);

  useEffect(() => {
    setDismissedMessage(false);
  }, [offerKey]);
  useOfferAnalyticsEffect(buttonState, offerKey, {
    placement,
    kind: input.kind,
    levelId: input.levelId,
  });

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (clickLockRef.current || input.disabled || buttonState !== 'ready') return;
      const rect = event.currentTarget.getBoundingClientRect?.() ?? null;
      clickLockRef.current = true;
      setLocalLoading(true);
      setDismissedMessage(false);
      const meta = { placement, kind: input.kind, levelId: input.levelId };
      void runWatchAndGrant(ads, input, meta, rect)
        .then((status) => {
          if (status === 'dismissed') setDismissedMessage(true);
        })
        .finally(() => {
          clickLockRef.current = false;
          setLocalLoading(false);
        });
    },
    [ads, buttonState, input, placement],
  );

  return {
    buttonState,
    dismissedMessage,
    isBusy: localLoading || ads.rewardedShowing,
    handleClick,
  };
}
