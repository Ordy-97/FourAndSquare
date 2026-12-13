import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { TopBarActions, TopBarBrand } from './TopBarContent.js';

const STICKY_TOP_BOX_SX = {
  position: 'sticky' as const,
  top: 0,
  zIndex: 1100,
  bgcolor: 'background.default',
  pt: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 6px)',
};

const TOP_BAR_INNER_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  gap: { xs: 0.25, sm: 0.5 },
  flexWrap: 'nowrap' as const,
};

export function StickyTopBar(): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const isSettings = location.pathname === '/settings';

  return (
    <Box sx={STICKY_TOP_BOX_SX}>
      <Container maxWidth="md" disableGutters sx={{ px: { xs: 0.5, sm: 2 } }}>
        <TopStatusBar>
          <Box sx={TOP_BAR_INNER_SX}>
            <TopBarBrand
              onNavigateHome={() => void navigate('/')}
              onOpenShop={() => void navigate('/shop')}
            />
            <TopBarActions
              isSettings={isSettings}
              onOpenSettings={() => void navigate('/settings')}
              label={t('settings.title')}
            />
          </Box>
        </TopStatusBar>
      </Container>
    </Box>
  );
}
