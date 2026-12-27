import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEconomyStore } from '../../economy/index.js';
import {
  formatDurationShort,
  getDayKey,
  getMsUntilNextDay,
  getRewardsClock,
  hasFreeChestSlot,
  useRewardsStore,
} from '../../rewards/index.js';
import {
  selectDailyOfferForDay,
  type DailyOfferDefinition,
  type ShopChestOffer,
} from '../config/index.js';
import { DEFAULT_SHOP_DATA, getShopStorage, type ShopData } from '../storage/shopStorage.js';

type TFunc = (k: string, o?: Record<string, unknown>) => string;

async function commitDailyOfferPurchase(
  offer: DailyOfferDefinition,
  dayKey: string,
  shopData: ShopData,
  t: TFunc,
) {
  const eco = useEconomyStore.getState();
  if (eco.coins < offer.offerCost)
    return { error: t('shop.missingCoins', { missing: offer.offerCost - eco.coins }) };
  const paid = await eco.purchaseItem({ cost: offer.offerCost });
  if (!paid) return {};
  const bonuses = Object.fromEntries(offer.items.map((p) => [p.bonusId, p.count]));
  await eco.creditReward({ bonuses, source: `dailyOffer:${dayKey}` });
  const next = { ...shopData, lastDailyOfferDayKey: dayKey };
  await getShopStorage().save(next);
  return { next, success: t('shop.dailyOffer.addedToast', { name: t(offer.titleKey) }) };
}

async function commitChestOfferPurchase(
  offer: ShopChestOffer,
  dayKey: string,
  shopData: ShopData,
  t: TFunc,
) {
  const eco = useEconomyStore.getState();
  if (eco.coins < offer.cost)
    return { error: t('shop.missingCoins', { missing: offer.cost - eco.coins }) };
  const paid = await eco.purchaseItem({ cost: offer.cost });
  if (!paid) return {};
  const nextCounter = shopData.chestPurchaseCounter + 1;
  await useRewardsStore.getState().earnChest(offer.kind, 'shop', `shop:${dayKey}:${nextCounter}`);
  const next = { ...shopData, chestPurchaseCounter: nextCounter };
  await getShopStorage().save(next);
  return {
    next,
    success: t('shop.chests.storedToast', { name: t(`rewards.chests.names.${offer.kind}`) }),
  };
}

export function useShopRewardsOffers(onFeedback: (msg: string, isError?: boolean) => void) {
  const { t } = useTranslation();
  const [shopData, setShopData] = useState<ShopData>(DEFAULT_SHOP_DATA);
  const [nowMs, setNowMs] = useState(() => getRewardsClock().now());
  const [busy, setBusy] = useState(false);
  const chests = useRewardsStore((s) => s.chests);

  useEffect(() => {
    void getShopStorage().load().then(setShopData);
    const timer = window.setInterval(() => setNowMs(getRewardsClock().now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const dayKey = getDayKey(nowMs);
  const purchasedToday = shopData.lastDailyOfferDayKey === dayKey;
  const slotsAvailable = hasFreeChestSlot(chests);
  const buyDailyOffer = useCallback(
    async (offer: DailyOfferDefinition) => {
      if (purchasedToday || busy) return;
      setBusy(true);
      try {
        const res = await commitDailyOfferPurchase(offer, dayKey, shopData, t);
        if (res.next) setShopData(res.next);
        if (res.error) onFeedback(res.error, true);
        if (res.success) onFeedback(res.success);
      } finally {
        setBusy(false);
      }
    },
    [busy, dayKey, onFeedback, purchasedToday, shopData, t],
  );

  const buyChestOffer = useCallback(
    async (offer: ShopChestOffer) => {
      if (busy || !slotsAvailable) return;
      setBusy(true);
      try {
        const res = await commitChestOfferPurchase(offer, dayKey, shopData, t);
        if (res.next) setShopData(res.next);
        if (res.error) onFeedback(res.error, true);
        if (res.success) onFeedback(res.success);
      } finally {
        setBusy(false);
      }
    },
    [busy, dayKey, onFeedback, shopData, slotsAvailable, t],
  );

  return {
    dailyOffer: selectDailyOfferForDay(dayKey),
    remainingLabel: formatDurationShort(getMsUntilNextDay(nowMs)),
    purchasedToday,
    slotsAvailable,
    isOfferPurchasing: busy,
    buyDailyOffer,
    buyChestOffer,
  };
}
