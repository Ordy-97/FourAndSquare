import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AppScreen, PlaceholderScreen } from '../../../shared/ui/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

function LockedActions({
  onBack,
  onDevOpen,
}: {
  readonly onBack: () => void;
  readonly onDevOpen: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.25 }}>
      <Button
        variant="contained"
        color="primary"
        startIcon={<ArrowBackIcon />}
        onClick={onBack}
        data-testid="shop-locked-back-btn"
        sx={{ borderRadius: 6, px: 3, py: 1 }}
      >
        {t('shop.lockedBackButton')}
      </Button>
      {import.meta.env.DEV && (
        <Button
          variant="outlined"
          color="warning"
          size="small"
          startIcon={<StorefrontOutlinedIcon />}
          onClick={onDevOpen}
          data-testid="dev-open-shop-btn"
          sx={{ borderRadius: 6, px: 2 }}
        >
          {t('shop.devPreviewButton')}
        </Button>
      )}
    </Box>
  );
}

export function ShopLockedView(): ReactNode {
  useTrackScreen('shop_locked');
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <AppScreen>
      <Box
        data-testid="shop-screen-locked"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <PlaceholderScreen
          icon={<LockOutlinedIcon sx={{ fontSize: 36, color: 'text.secondary' }} />}
          title={t('shop.lockedTitle')}
          description={t('shop.lockedDescription')}
          extra={
            <LockedActions
              onBack={() => void navigate('/')}
              onDevOpen={() => void navigate('/dev/shop')}
            />
          }
        />
      </Box>
    </AppScreen>
  );
}

export default ShopLockedView;
