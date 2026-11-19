import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Snackbar from '@mui/material/Snackbar';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { useShopState } from '../hooks/useShopState.js';
import { ShopHeader } from './ShopHeader.js';
import { ShopSection } from './ShopSection.js';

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

function ShopContent({ state }: { readonly state: ReturnType<typeof useShopState> }): ReactNode {
  return (
    <Container maxWidth="sm" sx={{ py: 2 }}>
      <ShopSection
        titleKey="shop.sectionBonuses"
        items={state.bonuses}
        walletCoins={state.economy.coins}
        currentLives={state.economy.lives}
        bonusInventory={state.economy.bonusInventory}
        onPurchase={state.handlePurchase}
        isPurchasing={state.isPurchasing}
      />
      <ShopSection
        titleKey="shop.sectionPacks"
        items={state.packs}
        walletCoins={state.economy.coins}
        currentLives={state.economy.lives}
        bonusInventory={state.economy.bonusInventory}
        onPurchase={state.handlePurchase}
        isPurchasing={state.isPurchasing}
      />
      <ShopSection
        titleKey="shop.sectionLives"
        items={state.livesItems}
        walletCoins={state.economy.coins}
        currentLives={state.economy.lives}
        bonusInventory={state.economy.bonusInventory}
        onPurchase={state.handlePurchase}
        isPurchasing={state.isPurchasing}
      />
    </Container>
  );
}

export function ShopScreen(): ReactNode {
  useTrackScreen('shop');
  const state = useShopState();

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default', pb: 10 }}>
      <ShopHeader
        coins={state.economy.coins}
        lives={state.economy.lives}
        onBack={state.handleBack}
      />
      <ShopContent state={state} />
      <ShopSuccessSnackbar
        message={state.successMessage}
        onClose={() => state.setSuccessMessage(null)}
      />
    </Box>
  );
}
