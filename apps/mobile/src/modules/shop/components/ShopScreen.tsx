import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import RadioButtonCheckedOutlinedIcon from '@mui/icons-material/RadioButtonCheckedOutlined';
import { useTranslation } from 'react-i18next';
import { AppScreen, OfflineChip, PlaceholderScreen } from '../../../shared/ui/index.js';

export function ShopScreen(): ReactNode {
  const { t } = useTranslation();

  return (
    <AppScreen statusBarContent={<OfflineChip />}>
      <PlaceholderScreen
        icon={<StorefrontOutlinedIcon sx={{ fontSize: 36 }} />}
        title={t('shop.title')}
        subtitle={t('shop.subtitle')}
        badge={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              icon={<PaletteOutlinedIcon />}
              label={t('shop.boardThemes')}
              size="small"
              color="primary"
              variant="outlined"
            />
            <Chip
              icon={<RadioButtonCheckedOutlinedIcon />}
              label={t('shop.dotSkins')}
              size="small"
              color="secondary"
              variant="outlined"
            />
          </Box>
        }
        description={t('shop.description')}
      />
    </AppScreen>
  );
}
