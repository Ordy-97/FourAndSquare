import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  DailyHeaderStreakButton,
  DailyStreakDropdownPage,
  useDailyStreakHeader,
} from '../../modules/daily/index.js';
import { isFeatureEnabled } from '../../shared/config/index.js';
import { TopStatusBar } from '../../shared/ui/TopStatusBar.js';
import { TopBarActions, TopBarBrand } from './TopBarContent.js';

const STICKY_TOP_BOX_SX = {
  position: 'sticky' as const,
  top: 0,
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

function renderStreakDropdown(p: {
  readonly dailyPlus: boolean;
  readonly streakOpen: boolean;
  readonly onClose: () => void;
  readonly pathname: string;
  readonly streakState: ReturnType<typeof useDailyStreakHeader>;
}): ReactNode {
  if (!p.dailyPlus) return null;
  return (
    <DailyStreakDropdownPage
      open={p.streakOpen}
      onClose={p.onClose}
      pathname={p.pathname}
      unlocked={p.streakState.unlocked}
      countdown={p.streakState.countdown}
      vm={p.streakState.vm}
    />
  );
}

export function StickyTopBar(): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const dailyPlus = isFeatureEnabled('dailyPlus');
  const streakState = useDailyStreakHeader(location.pathname);
  const [streakOpen, setStreakOpen] = useState(false);

  useEffect(() => {
    setStreakOpen(false);
  }, [location.pathname]);

  const streakButton = dailyPlus ? (
    <DailyHeaderStreakButton
      vm={streakState.vm}
      open={streakOpen}
      onToggle={() => setStreakOpen((prev) => !prev)}
    />
  ) : null;

  return (
    <Box sx={{ ...STICKY_TOP_BOX_SX, zIndex: streakOpen ? 1200 : 1100 }}>
      <Container
        maxWidth="md"
        disableGutters
        sx={{
          position: 'relative',
          zIndex: 2,
          bgcolor: 'background.default',
          px: { xs: 0.5, sm: 2 },
        }}
      >
        <TopStatusBar>
          <Box sx={TOP_BAR_INNER_SX}>
            <TopBarBrand
              onNavigateHome={() => void navigate('/')}
              onOpenShop={() => void navigate('/shop')}
            />
            <TopBarActions
              isSettings={location.pathname === '/settings'}
              onOpenSettings={() => void navigate('/settings')}
              label={t('settings.title')}
              streakSlot={streakButton}
            />
          </Box>
        </TopStatusBar>
      </Container>
      {renderStreakDropdown({
        dailyPlus,
        streakOpen,
        onClose: () => setStreakOpen(false),
        pathname: location.pathname,
        streakState,
      })}
    </Box>
  );
}
