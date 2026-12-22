import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';

export interface ShopHeaderProps {
  readonly onBack: () => void;
  readonly refreshLabel?: string;
}

const HEADER_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  py: 1,
  px: { xs: 1.5, sm: 2 },
  borderBottom: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.paper',
} as const;

export function ShopHeader({ onBack, refreshLabel }: ShopHeaderProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={HEADER_SX}>
      <IconButton
        size="medium"
        onClick={onBack}
        aria-label={t('shop.backButton')}
        data-testid="shop-back-button"
        edge="start"
      >
        <ArrowBackIcon />
      </IconButton>
      <Typography variant="h6" component="h1" sx={{ fontWeight: 800, flex: 1 }}>
        {t('shop.title')}
      </Typography>
      {refreshLabel ? (
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          {t('shop.refreshIn', { time: refreshLabel })}
        </Typography>
      ) : null}
    </Box>
  );
}
