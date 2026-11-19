import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { getBoardAudio } from '../../board/index.js';
import type { PurchaseItemInput } from '../../economy/index.js';
import { useEconomy } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { getShopItemsByCategory, type ShopItemConfig } from '../config/index.js';
import { toPurchaseInput } from '../services/index.js';

function useShopPurchase(
  purchaseItem: (input: PurchaseItemInput) => Promise<boolean>,
  setSuccessMessage: (msg: string) => void,
) {
  const { t } = useTranslation();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handlePurchase = async (item: ShopItemConfig) => {
    setIsPurchasing(true);
    try {
      const success = await purchaseItem(toPurchaseInput(item));
      if (success) {
        if (useSettingsStore.getState().soundEnabled) getBoardAudio().play('dialogOpen');
        setSuccessMessage(t('shop.purchaseSuccess', { name: t(item.titleKey) }));
      }
    } finally {
      setIsPurchasing(false);
    }
  };

  return { isPurchasing, handlePurchase };
}

export function useShopState() {
  const navigate = useNavigate();
  const economy = useEconomy();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { isPurchasing, handlePurchase } = useShopPurchase(economy.purchaseItem, setSuccessMessage);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      void navigate('/');
    }
  };

  return {
    economy,
    bonuses: getShopItemsByCategory('bonuses'),
    packs: getShopItemsByCategory('packs'),
    livesItems: getShopItemsByCategory('lives'),
    successMessage,
    setSuccessMessage,
    isPurchasing,
    handlePurchase,
    handleBack,
  };
}
