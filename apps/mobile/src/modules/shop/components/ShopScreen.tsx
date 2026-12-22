import { useEffect, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Snackbar from '@mui/material/Snackbar';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { SHOP_CHEST_OFFERS } from '../config/index.js';
import { useShopState } from '../hooks/useShopState.js';
import { ShopBonusesSection } from './ShopBonusesSection.js';
import { ShopChestsSection } from './ShopChestsSection.js';
import { ShopDailyOfferSection } from './ShopDailyOfferSection.js';
import { ShopDevToolbar } from './ShopDevToolbar.js';
import { ShopHeader } from './ShopHeader.js';
import { ShopInventoryStrip } from './ShopInventoryStrip.js';
import { ShopLivesSection } from './ShopLivesSection.js';
import { ShopMascotGiftBanner } from './ShopMascotGiftBanner.js';
import { ShopPurchaseEffects } from './ShopPurchaseEffects.js';
import { ShopStickyTabs, type ShopTabId } from './ShopStickyTabs.js';
import styles from './ShopStyles.module.scss';

export interface ShopScreenProps {
  readonly isDevPreview?: boolean;
}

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

function ShopToast({
  message,
  severity,
  onClose,
}: {
  readonly message: string | null;
  readonly severity: 'success' | 'warning';
  readonly onClose: () => void;
}): ReactNode {
  if (!message) return null;
  return (
    <Snackbar
      open={Boolean(message)}
      autoHideDuration={2200}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{ bottom: { xs: 78, sm: 24 } }}
    >
      <Alert
        role="status"
        onClose={onClose}
        severity={severity}
        variant="filled"
        data-testid={severity === 'success' ? 'shop-success-snackbar' : 'shop-error-snackbar'}
        sx={{ width: '100%', fontWeight: 700, borderRadius: 2 }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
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

function ShopMainBody({
  state,
  tabs,
}: {
  readonly state: ShopState;
  readonly tabs: readonly ShopTabId[];
}): ReactNode {
  const { activeTab, selectTab } = useShopScrollTabs(tabs);
  const rewardsOn = isFeatureEnabled('rewards');
  return (
    <Container maxWidth="sm" sx={{ py: 1.5 }}>
      <ShopInventoryStrip
        bonuses={state.bonuses}
        inventory={state.economy.bonusInventory}
        bouncedTargets={state.effects.bouncedTargets}
        onFocusBonus={state.focusBonusCard}
      />
      <ShopStickyTabs tabs={tabs} activeTab={activeTab} onSelectTab={selectTab} />
      {rewardsOn ? (
        <ShopRewardsSections state={state} />
      ) : (
        <ShopMascotGiftBanner
          stage={state.shopGiftStage}
          onClaimFreeGift={state.claimFreeGift}
          onGoToEquip={state.goToEquipNextLevel}
        />
      )}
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
      />
    </Container>
  );
}

export function ShopScreen({ isDevPreview = false }: ShopScreenProps): ReactNode {
  useTrackScreen('shop');
  const state = useShopState();
  const rewardsOn = isFeatureEnabled('rewards');
  const tabs: readonly ShopTabId[] = rewardsOn
    ? ['offers', 'chests', 'bonuses', 'lives']
    : ['bonuses', 'lives'];
  return (
    <Box
      className={styles.shopRoot}
      sx={{ pb: 11 }}
      onClick={() => {
        if (state.pendingConfirmKey !== null) state.clearPendingConfirm();
      }}
    >
      {isDevPreview && <ShopDevToolbar />}
      <ShopHeader
        onBack={state.handleBack}
        refreshLabel={rewardsOn ? state.offers.remainingLabel : undefined}
      />
      <ShopMainBody state={state} tabs={tabs} />
      <ShopPurchaseEffects badges={state.effects.badges} sparks={state.effects.sparks} />
      <ShopToast
        message={state.successMessage}
        severity="success"
        onClose={() => state.setSuccessMessage(null)}
      />
      <ShopToast
        message={state.errorMessage}
        severity="warning"
        onClose={() => state.setErrorMessage(null)}
      />
    </Box>
  );
}
