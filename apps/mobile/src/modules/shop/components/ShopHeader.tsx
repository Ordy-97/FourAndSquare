import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteIcon from '@mui/icons-material/Favorite';
import TollOutlinedIcon from '@mui/icons-material/TollOutlined';
import { useTranslation } from 'react-i18next';

export interface ShopHeaderProps {
  readonly coins: number;
  readonly lives: number;
  readonly onBack: () => void;
}

const HEADER_SX = {
  position: 'sticky' as const,
  top: 0,
  zIndex: 1100,
  bgcolor: 'background.paper',
  borderBottom: '1px solid',
  borderColor: 'divider',
  px: 2,
  py: 1,
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

export function ShopHeader({ coins, lives, onBack }: ShopHeaderProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={HEADER_SX}>
      <IconButton
        edge="start"
        onClick={onBack}
        aria-label={t('shop.backButton')}
        data-testid="shop-back-button"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ArrowBackIcon />
      </IconButton>

      <Typography variant="h6" fontWeight={800} sx={{ flex: 1 }}>
        {t('shop.title')}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Chip
          icon={<FavoriteIcon sx={{ color: 'error.main !important', fontSize: 16 }} />}
          label={`${lives}/5`}
          size="small"
          variant="outlined"
          data-testid="shop-lives-balance"
          sx={{ fontWeight: 700 }}
        />
        <Chip
          icon={<TollOutlinedIcon sx={{ color: 'warning.main !important', fontSize: 16 }} />}
          label={coins}
          size="small"
          color="primary"
          variant="outlined"
          data-testid="shop-coins-balance"
          sx={{ fontWeight: 700 }}
        />
      </Box>
    </Box>
  );
}
