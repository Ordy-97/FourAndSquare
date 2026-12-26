import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useShopState } from '../hooks/useShopState.js';
import { ShopDevToolbar } from './ShopDevToolbar.js';
import { ShopHeader } from './ShopHeader.js';
import { ShopMainBody } from './ShopMainBody.js';
import { ShopPurchaseEffects } from './ShopPurchaseEffects.js';
import type { ShopTabId } from './ShopStickyTabs.js';
import styles from './ShopStyles.module.scss';

export interface ShopScreenProps {
  readonly isDevPreview?: boolean;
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
