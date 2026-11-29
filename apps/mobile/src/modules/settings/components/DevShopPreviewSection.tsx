import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

export function DevShopPreviewSection(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 1 }}>
        {t('shop.devToolbarLabel')}
      </Typography>
      <Button
        variant="outlined"
        color="warning"
        size="small"
        startIcon={<StorefrontOutlinedIcon />}
        onClick={() => void navigate('/dev/shop')}
        data-testid="dev-settings-open-shop-btn"
      >
        {t('shop.devPreviewButton')}
      </Button>
    </Paper>
  );
}
