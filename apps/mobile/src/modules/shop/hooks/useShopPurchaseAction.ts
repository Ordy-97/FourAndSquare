import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getBoardAudio } from '../../board/index.js';
import type { PurchaseItemInput } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { toPurchaseInput } from '../services/index.js';
import type { BounceTarget } from './usePurchaseEffects.js';

interface PurchaseActionParams {
  readonly purchaseItem: (input: PurchaseItemInput) => Promise<boolean>;
  readonly confirm: {
    readonly isArmed: (key: string) => boolean;
    readonly arm: (key: string) => void;
    readonly clear: () => void;
  };
  readonly triggerBurst: (
    rect: DOMRect | null,
    label: string,
    colorVar: string,
    targets: readonly BounceTarget[],
  ) => void;
}

function getAccentVar(item: ShopItemConfig): string {
  return item.bonusId
    ? `var(--mui-palette-bonuses-${item.bonusId}-main)`
    : 'var(--mui-palette-secondary-main)';
}

function getBounceTargets(item: ShopItemConfig): readonly BounceTarget[] {
  return item.bonusId ? ['coins', item.bonusId] : ['coins', 'lives'];
}

export function useShopPurchaseAction({
  purchaseItem,
  confirm,
  triggerBurst,
}: PurchaseActionParams) {
  const { t } = useTranslation();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handlePurchase = useCallback(
    async (item: ShopItemConfig, rect: DOMRect | null = null) => {
      if (!confirm.isArmed(item.id)) {
        confirm.arm(item.id);
        return;
      }
      confirm.clear();
      setIsPurchasing(true);
      try {
        const ok = await purchaseItem(toPurchaseInput(item));
        if (!ok) return;
        if (useSettingsStore.getState().soundEnabled) getBoardAudio().play('star');
        const label = item.bonusId ? `+${item.count}` : `+${item.count} ♥`;
        triggerBurst(rect, label, getAccentVar(item), getBounceTargets(item));
        setSuccessMessage(t('shop.purchaseSuccess', { name: t(item.titleKey) }));
      } finally {
        setIsPurchasing(false);
      }
    },
    [confirm, purchaseItem, t, triggerBurst],
  );

  return { isPurchasing, successMessage, setSuccessMessage, handlePurchase };
}
