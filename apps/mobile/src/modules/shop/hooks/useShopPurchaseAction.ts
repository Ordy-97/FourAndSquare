import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getBoardAudio } from '../../board/index.js';
import type { PurchaseItemInput } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { toPurchaseInput } from '../services/index.js';
import type { BounceTarget } from './usePurchaseEffects.js';

interface PurchaseActionParams {
  readonly walletCoins: number;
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

function formatSuccessToast(
  item: ShopItemConfig,
  t: (k: string, o?: Record<string, unknown>) => string,
): string {
  return item.bonusId
    ? t('shop.bonusAddedToast', { name: t(`shop.items.${item.bonusId}.title`), count: item.count })
    : t('shop.purchaseSuccess', { name: t(item.titleKey) });
}

async function performShopItemBuy(
  p: PurchaseActionParams,
  item: ShopItemConfig,
  rect: DOMRect | null,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const ok = await p.purchaseItem(toPurchaseInput(item));
  if (!ok)
    return p.walletCoins < item.cost
      ? { error: t('shop.missingCoins', { missing: item.cost - p.walletCoins }) }
      : {};
  if (useSettingsStore.getState().soundEnabled) getBoardAudio().play('star');
  p.triggerBurst(
    rect,
    item.bonusId ? `+${item.count}` : `+${item.count} ♥`,
    getAccentVar(item),
    getBounceTargets(item),
  );
  return { success: formatSuccessToast(item, t) };
}

export function useShopPurchaseAction(params: PurchaseActionParams) {
  const { t } = useTranslation();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePurchase = useCallback(
    async (item: ShopItemConfig, rect: DOMRect | null = null) => {
      if (params.walletCoins < item.cost && !params.confirm.isArmed(item.id)) {
        setErrorMessage(t('shop.missingCoins', { missing: item.cost - params.walletCoins }));
        return;
      }
      if (!params.confirm.isArmed(item.id)) {
        params.confirm.arm(item.id);
        return;
      }
      params.confirm.clear();
      setIsPurchasing(true);
      try {
        const outcome = await performShopItemBuy(params, item, rect, t);
        if (outcome.error) setErrorMessage(outcome.error);
        if (outcome.success) {
          setErrorMessage(null);
          setSuccessMessage(outcome.success);
        }
      } finally {
        setIsPurchasing(false);
      }
    },
    [params, t],
  );

  return {
    isPurchasing,
    successMessage,
    setSuccessMessage,
    errorMessage,
    setErrorMessage,
    handlePurchase,
  };
}
