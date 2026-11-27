import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Snackbar from '@mui/material/Snackbar';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { useShopState } from '../hooks/useShopState.js';
import { ShopBonusesSection } from './ShopBonusesSection.js';
import { ShopDevToolbar } from './ShopDevToolbar.js';
import { ShopHeader } from './ShopHeader.js';
import { ShopHeroBanner } from './ShopHeroBanner.js';
import { ShopLivesSection } from './ShopLivesSection.js';
import { ShopPurchaseEffects } from './ShopPurchaseEffects.js';
import styles from './ShopStyles.module.scss';

export interface ShopScreenProps {
  readonly isDevPreview?: boolean;
}

type ShopState = ReturnType<typeof useShopState>;

function ShopSuccessSnackbar({
  message,
  onClose,
}: {
  readonly message: string | null;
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
        onClose={onClose}
        severity="success"
        variant="filled"
        data-testid="shop-success-snackbar"
        sx={{ width: '100%', fontWeight: 700, borderRadius: 2 }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}

function scrollToLivesSection(): void {
  document.getElementById('shop-sec-lives')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function ShopMainBody({ state }: { readonly state: ShopState }): ReactNode {
  return (
    <Container maxWidth="sm" sx={{ py: 2 }}>
      <ShopHeroBanner bundleMode={state.bundleMode} onChangeMode={state.setBundleMode} />
      <ShopBonusesSection
        bonuses={state.bonuses}
        packs={state.packs}
        bundleMode={state.bundleMode}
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
        coins={state.animatedCoins}
        lives={state.livesInfo.lives}
        countdown={state.livesInfo.formattedCountdown}
        bonuses={state.bonuses}
        inventory={state.economy.bonusInventory}
        bouncedTargets={state.effects.bouncedTargets}
        onBack={state.handleBack}
        onFocusBonus={state.focusBonusCard}
        onScrollToLives={scrollToLivesSection}
      />
      <ShopMainBody state={state} />
      <ShopPurchaseEffects badges={state.effects.badges} sparks={state.effects.sparks} />
      <ShopSuccessSnackbar
        message={state.successMessage}
        onClose={() => state.setSuccessMessage(null)}
      />
    </Box>
  );
}
