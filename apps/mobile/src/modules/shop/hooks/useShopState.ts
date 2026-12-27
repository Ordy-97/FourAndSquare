import { useCallback, useEffect, useState } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  getShopIntroStage,
  loadTutorialData,
  setShopIntroStage,
} from '../../../shared/tutorial/index.js';
import { getBoardAudio } from '../../board/index.js';
import { useEconomy, useLives } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { getShopItemsByCategory } from '../config/index.js';
import type { ShopBundleMode } from '../services/index.js';
import { useInlineConfirm } from './useInlineConfirm.js';
import { usePurchaseEffects } from './usePurchaseEffects.js';
import { useShopPurchaseAction } from './useShopPurchaseAction.js';
import { useShopRewardsOffers } from './useShopRewardsOffers.js';

function playTapSound(): void {
  if (useSettingsStore.getState().soundEnabled) getBoardAudio().play('tap');
}

function useFocusBonusCard() {
  const [highlightedBonusId, setHighlightedBonusId] = useState<BonusId | null>(null);
  const focusBonusCard = useCallback((bonusId: BonusId) => {
    playTapSound();
    setHighlightedBonusId(bonusId);
    document
      .getElementById(`shop-card-${bonusId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => setHighlightedBonusId((prev) => (prev === bonusId ? null : prev)), 900);
  }, []);
  return { highlightedBonusId, focusBonusCard };
}

function useBundleModeState(clearConfirm: () => void) {
  const [bundleMode, setMode] = useState<ShopBundleMode>('x1');
  const setBundleMode = useCallback(
    (mode: ShopBundleMode) => {
      if (mode === bundleMode) return;
      playTapSound();
      clearConfirm();
      setMode(mode);
    },
    [bundleMode, clearConfirm],
  );
  return { bundleMode, setBundleMode };
}

function useShopGiftGuide(
  grantBonus: (bonusId: BonusId, count: number) => Promise<void>,
  navigate: ReturnType<typeof useNavigate>,
) {
  const [shopGiftStage, setShopGiftStage] = useState(getShopIntroStage);
  useEffect(() => {
    void loadTutorialData().then(() => setShopGiftStage(getShopIntroStage()));
  }, []);
  return {
    shopGiftStage,
    claimFreeGift: useCallback(() => {
      playTapSound();
      void grantBonus('hint', 1);
      void setShopIntroStage('equip_next');
      setShopGiftStage('equip_next');
    }, [grantBonus]),
    goToEquipNextLevel: useCallback(() => {
      playTapSound();
      void navigate('/');
    }, [navigate]),
  };
}

function useShopAdLifeCallback(
  effects: ReturnType<typeof usePurchaseEffects>,
  action: ReturnType<typeof useShopPurchaseAction>,
) {
  const { t } = useTranslation();
  return useCallback(
    (rect: DOMRect | null) => {
      effects.triggerBurst(rect, '+1 ♥', 'var(--mui-palette-secondary-main)', ['lives']);
      action.setErrorMessage(null);
      action.setSuccessMessage(t('ads.rewarded.shopLifeToast'));
    },
    [action, effects, t],
  );
}

export function useShopState() {
  const navigate = useNavigate();
  const economy = useEconomy();
  const livesInfo = useLives();
  const confirm = useInlineConfirm();
  const effects = usePurchaseEffects();
  const { bundleMode, setBundleMode } = useBundleModeState(confirm.clear);
  const { highlightedBonusId, focusBonusCard } = useFocusBonusCard();
  const action = useShopPurchaseAction({
    walletCoins: economy.coins,
    purchaseItem: economy.purchaseItem,
    confirm,
    triggerBurst: effects.triggerBurst,
  });
  const onOfferFeedback = useCallback(
    (msg: string, isError?: boolean) =>
      isError ? action.setErrorMessage(msg) : action.setSuccessMessage(msg),
    [action],
  );
  const offers = useShopRewardsOffers(onOfferFeedback);
  const giftGuide = useShopGiftGuide(economy.grantBonus, navigate);
  const handleBack = useCallback(
    () => void (window.history.length > 1 ? navigate(-1) : navigate('/')),
    [navigate],
  );
  const handleAdLifeRewarded = useShopAdLifeCallback(effects, action);
  return {
    economy,
    livesInfo,
    bundleMode,
    setBundleMode,
    bonuses: getShopItemsByCategory('bonuses'),
    packs: getShopItemsByCategory('packs'),
    livesItems: getShopItemsByCategory('lives'),
    pendingConfirmKey: confirm.pendingKey,
    clearPendingConfirm: confirm.clear,
    highlightedBonusId,
    focusBonusCard,
    effects,
    offers,
    ...giftGuide,
    handleBack,
    handleAdLifeRewarded,
    ...action,
  };
}
