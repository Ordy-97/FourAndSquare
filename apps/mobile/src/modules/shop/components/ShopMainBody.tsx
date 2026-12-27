import { useEffect, useState, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { SHOP_CHEST_OFFERS } from '../config/index.js';
import type { useShopState } from '../hooks/useShopState.js';
import { ShopBonusesSection } from './ShopBonusesSection.js';
import { ShopChestsSection } from './ShopChestsSection.js';
import { ShopDailyOfferSection } from './ShopDailyOfferSection.js';
import { ShopInventoryStrip } from './ShopInventoryStrip.js';
import { ShopLivesSection } from './ShopLivesSection.js';
import { ShopMascotGiftBanner } from './ShopMascotGiftBanner.js';
import { ShopStickyTabs, type ShopTabId } from './ShopStickyTabs.js';

type ShopState = ReturnType<typeof useShopState>;

function useShopScrollTabs(tabs: readonly ShopTabId[]) {
  const [activeTab, setActiveTab] = useState<ShopTabId>(tabs[0] ?? 'bonuses');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (!visible) return;
        const id = visible.target.id.replace('shop-sec-', '') as ShopTabId;
        if (tabs.includes(id)) setActiveTab(id);
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 },
    );
    for (const tab of tabs) {
      const el = document.getElementById(`shop-sec-${tab}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [tabs]);
  const selectTab = (tab: ShopTabId) => {
    setActiveTab(tab);
    document
      .getElementById(`shop-sec-${tab}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return { activeTab, selectTab };
}

function ShopRewardsSections({ state }: { readonly state: ShopState }): ReactNode {
  if (!isFeatureEnabled('rewards')) return null;
  return (
    <>
      <ShopDailyOfferSection
        offer={state.offers.dailyOffer}
        remainingLabel={state.offers.remainingLabel}
        purchasedToday={state.offers.purchasedToday}
        walletCoins={state.economy.coins}
        isPurchasing={state.offers.isOfferPurchasing}
        onBuyOffer={(o) => void state.offers.buyDailyOffer(o)}
      />
      <ShopMascotGiftBanner
        stage={state.shopGiftStage}
        onClaimFreeGift={state.claimFreeGift}
        onGoToEquip={state.goToEquipNextLevel}
      />
      <ShopChestsSection
        offers={SHOP_CHEST_OFFERS}
        slotsAvailable={state.offers.slotsAvailable}
        isPurchasing={state.offers.isOfferPurchasing}
        onBuyChest={(o) => void state.offers.buyChestOffer(o)}
      />
    </>
  );
}

function ShopTopArea({ state }: { readonly state: ShopState }): ReactNode {
  if (isFeatureEnabled('rewards')) return <ShopRewardsSections state={state} />;
  return (
    <ShopMascotGiftBanner
      stage={state.shopGiftStage}
      onClaimFreeGift={state.claimFreeGift}
      onGoToEquip={state.goToEquipNextLevel}
    />
  );
}

function ShopBonusesAndLives({ state }: { readonly state: ShopState }): ReactNode {
  return (
    <>
      <ShopBonusesSection
        bonuses={state.bonuses}
        packs={state.packs}
        bundleMode={state.bundleMode}
        onChangeMode={state.setBundleMode}
        walletCoins={state.economy.coins}
        bonusInventory={state.economy.bonusInventory}
        pendingConfirmKey={state.pendingConfirmKey}
        highlightedBonusId={state.highlightedBonusId}
        isPurchasing={state.isPurchasing}
        onPurchase={state.handlePurchase}
      />
      <ShopLivesSection
        items={state.livesItems}
        walletCoins={state.economy.coins}
        currentLives={state.livesInfo.lives}
        maxLives={state.livesInfo.maxLives}
        countdown={state.livesInfo.formattedCountdown}
        pendingConfirmKey={state.pendingConfirmKey}
        isPurchasing={state.isPurchasing}
        onPurchase={state.handlePurchase}
        onAdLifeRewarded={state.handleAdLifeRewarded}
      />
    </>
  );
}

export function ShopMainBody({
  state,
  tabs,
}: {
  readonly state: ShopState;
  readonly tabs: readonly ShopTabId[];
}): ReactNode {
  const { activeTab, selectTab } = useShopScrollTabs(tabs);
  return (
    <Container maxWidth="sm" sx={{ py: 1.5 }}>
      <ShopInventoryStrip
        bonuses={state.bonuses}
        inventory={state.economy.bonusInventory}
        bouncedTargets={state.effects.bouncedTargets}
        onFocusBonus={state.focusBonusCard}
      />
      <ShopStickyTabs tabs={tabs} activeTab={activeTab} onSelectTab={selectTab} />
      <ShopTopArea state={state} />
      <ShopBonusesAndLives state={state} />
    </Container>
  );
}
