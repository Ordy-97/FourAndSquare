import { useCallback, useState } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import { useNavigate } from 'react-router';
import { getBoardAudio } from '../../board/index.js';
import { useEconomy, useLives } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { getShopItemsByCategory } from '../config/index.js';
import type { ShopBundleMode } from '../services/index.js';
import { useAnimatedCounter } from './useAnimatedCounter.js';
import { useInlineConfirm } from './useInlineConfirm.js';
import { usePurchaseEffects } from './usePurchaseEffects.js';
import { useShopPurchaseAction } from './useShopPurchaseAction.js';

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

export function useShopState() {
  const navigate = useNavigate();
  const economy = useEconomy();
  const livesInfo = useLives();
  const confirm = useInlineConfirm();
  const effects = usePurchaseEffects();
  const { bundleMode, setBundleMode } = useBundleModeState(confirm.clear);
  const animatedCoins = useAnimatedCounter(economy.coins);
  const { highlightedBonusId, focusBonusCard } = useFocusBonusCard();
  const action = useShopPurchaseAction({
    purchaseItem: economy.purchaseItem,
    confirm,
    triggerBurst: effects.triggerBurst,
  });

  const handleBack = useCallback(() => {
    if (window.history.length > 1) navigate(-1);
    else void navigate('/');
  }, [navigate]);

  return {
    economy,
    livesInfo,
    animatedCoins,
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
    handleBack,
    ...action,
  };
}
