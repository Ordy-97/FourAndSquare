import { analyticsService } from '../../../services/analyticsService.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import {
  useEconomyStore,
  type AdRewardsClaimed,
  type VictoryRewardContext,
} from '../../economy/index.js';
import type { AdsState, RewardedAdKind } from '../model/index.js';
import { canOfferRewarded } from './adsGate.js';

export type RewardedButtonKind = 'life' | 'refundLife' | 'doubleCoins' | 'doubleChest';

export type RewardedButtonState = 'hidden' | 'ready' | 'loading' | 'unavailable' | 'dailyCap';

export interface RewardedAdOutcome {
  readonly kind: RewardedButtonKind;
  readonly livesAdded: number;
  readonly coinsAdded: number;
}

export interface RewardedAdAnalyticsPayload {
  readonly placement: string;
  readonly kind: RewardedButtonKind;
  readonly levelId?: string;
}

export type RewardedAdAnalyticsEvent =
  | 'ad_rewarded_offered'
  | 'ad_rewarded_started'
  | 'ad_rewarded_completed'
  | 'ad_rewarded_dismissed'
  | 'ad_rewarded_unavailable';

export function toGateKind(kind: RewardedButtonKind): RewardedAdKind {
  return kind === 'life' || kind === 'refundLife' ? 'lives' : 'doubleCoins';
}

export function defaultPlacementForKind(kind: RewardedButtonKind): string {
  switch (kind) {
    case 'life':
      return 'no_lives';
    case 'refundLife':
      return 'defeat_modal';
    case 'doubleCoins':
      return 'victory_modal';
    case 'doubleChest':
      return 'chapter_chest';
  }
}

export function isRewardAlreadyClaimed(
  kind: RewardedButtonKind,
  claimed: AdRewardsClaimed,
  ids: { readonly resultId?: string; readonly chapterNumber?: number },
): boolean {
  if (kind === 'refundLife') {
    return Boolean(ids.resultId && claimed.defeatLifeRefundIds.includes(ids.resultId));
  }
  if (kind === 'doubleCoins') {
    return Boolean(ids.resultId && claimed.doubledVictoryIds.includes(ids.resultId));
  }
  if (kind === 'doubleChest') {
    return (
      ids.chapterNumber !== undefined && claimed.doubledChestChapters.includes(ids.chapterNumber)
    );
  }
  return false;
}

export interface ResolveRewardedButtonStateInput {
  readonly kind: RewardedButtonKind;
  readonly isAvailable: boolean;
  readonly isUnlocked: boolean;
  readonly alreadyUsed: boolean;
  readonly adsState: AdsState;
  readonly nowMs: number;
  readonly canRequestAds: boolean;
  readonly isLoading: boolean;
  readonly isShowing: boolean;
  readonly isUnavailable: boolean;
}

export function resolveRewardedButtonState(
  input: ResolveRewardedButtonStateInput,
): RewardedButtonState {
  if (!input.isAvailable || !input.isUnlocked || input.alreadyUsed) return 'hidden';
  const gate = canOfferRewarded(toGateKind(input.kind), input.adsState, input.nowMs, {
    isAvailable: input.isAvailable,
    isUnlocked: input.isUnlocked,
  });
  if (!gate.ok && gate.reason === 'dailyCap') return 'dailyCap';
  if (input.isShowing || input.isLoading) return 'loading';
  if (!input.canRequestAds || input.isUnavailable) return 'unavailable';
  return 'ready';
}

export interface GrantRewardInput {
  readonly kind: RewardedButtonKind;
  readonly resultId?: string;
  readonly victoryContext?: VictoryRewardContext;
  readonly chapterNumber?: number;
}

function triggerRewardFeedback(): void {
  void capacitorHapticsPort.impact('light');
  const audio = getBoardAudio();
  if (!audio.isMuted?.()) audio.play('star');
}

async function executeGrantByKind(input: GrantRewardInput): Promise<RewardedAdOutcome> {
  const store = useEconomyStore.getState();
  switch (input.kind) {
    case 'life': {
      const res = await store.grantAdLife();
      return { kind: 'life', livesAdded: res.livesAdded, coinsAdded: 0 };
    }
    case 'refundLife': {
      if (!input.resultId) return { kind: 'refundLife', livesAdded: 0, coinsAdded: 0 };
      const res = await store.refundDefeatLife(input.resultId);
      return { kind: 'refundLife', livesAdded: res.livesAdded, coinsAdded: 0 };
    }
    case 'doubleCoins': {
      if (!input.resultId || !input.victoryContext) {
        return { kind: 'doubleCoins', livesAdded: 0, coinsAdded: 0 };
      }
      const res = await store.doubleVictoryCoins(input.resultId, input.victoryContext);
      return { kind: 'doubleCoins', livesAdded: 0, coinsAdded: res.coinsAdded };
    }
    case 'doubleChest': {
      if (input.chapterNumber === undefined) {
        return { kind: 'doubleChest', livesAdded: 0, coinsAdded: 0 };
      }
      const res = await store.doubleChestCoins(input.chapterNumber);
      return { kind: 'doubleChest', livesAdded: 0, coinsAdded: res.coinsAdded };
    }
  }
}

export async function grantRewardForKind(input: GrantRewardInput): Promise<RewardedAdOutcome> {
  const outcome = await executeGrantByKind(input);
  if (outcome.livesAdded > 0 || outcome.coinsAdded > 0) {
    triggerRewardFeedback();
  }
  return outcome;
}

export function trackRewardedAdEvent(
  eventName: RewardedAdAnalyticsEvent,
  payload: RewardedAdAnalyticsPayload,
): void {
  analyticsService.track({
    eventName,
    properties: {
      placement: payload.placement,
      kind: payload.kind,
      levelId: payload.levelId ?? null,
    },
  });
}
