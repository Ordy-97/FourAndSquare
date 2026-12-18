import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  findCatalogItem,
  getCosmeticArtUrl,
  resolveFrameAccentColor,
  useCosmeticsStore,
} from '../../modules/cosmetics/index.js';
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
  pt: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 10px)',
  pb: 0.25,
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

const BAR_CONTAINER_SX = {
  position: 'relative',
  zIndex: 2,
  bgcolor: 'background.default',
  px: { xs: 0.5, sm: 2 },
} as const;

function TopBarShell(p: {
  readonly isSettings: boolean;
  readonly streakSlot: ReactNode;
  readonly onHome: () => void;
  readonly onShop: () => void;
  readonly onProfile?: () => void;
  readonly xpFrameColor?: string | null;
  readonly xpFrameIconUrl?: string | null;
  readonly onSettings: () => void;
  readonly settingsLabel: string;
}): ReactNode {
  return (
    <Container maxWidth="md" disableGutters sx={BAR_CONTAINER_SX}>
      <TopStatusBar>
        <Box sx={TOP_BAR_INNER_SX}>
          <TopBarBrand
            onNavigateHome={p.onHome}
            onOpenShop={p.onShop}
            onOpenProfile={p.onProfile}
            xpFrameColor={p.xpFrameColor}
            xpFrameIconUrl={p.xpFrameIconUrl}
          />
          <TopBarActions
            isSettings={p.isSettings}
            onOpenSettings={p.onSettings}
            label={p.settingsLabel}
            streakSlot={p.streakSlot}
          />
        </Box>
      </TopStatusBar>
    </Container>
  );
}

function useXpFrameProps(cosmeticsOn: boolean) {
  const frameId = useCosmeticsStore((s) => s.data.equipped.frame);
  const frameItem = cosmeticsOn && frameId ? findCatalogItem(frameId) : undefined;
  return {
    xpFrameColor: frameItem ? resolveFrameAccentColor(frameId) : null,
    xpFrameIconUrl: frameItem ? getCosmeticArtUrl(frameItem.asset) : null,
  };
}

export function StickyTopBar(): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const dailyPlus = isFeatureEnabled('dailyPlus');
  const cosmeticsOn = isFeatureEnabled('cosmetics');
  const { xpFrameColor, xpFrameIconUrl } = useXpFrameProps(cosmeticsOn);
  const streakState = useDailyStreakHeader(location.pathname);
  const [streakOpen, setStreakOpen] = useState(false);

  useEffect(() => setStreakOpen(false), [location.pathname]);
  const streakSlot = dailyPlus ? (
    <DailyHeaderStreakButton
      vm={streakState.vm}
      open={streakOpen}
      onToggle={() => setStreakOpen((p) => !p)}
    />
  ) : null;

  return (
    <Box sx={{ ...STICKY_TOP_BOX_SX, zIndex: streakOpen ? 1200 : 1100 }}>
      <TopBarShell
        isSettings={location.pathname === '/settings'}
        streakSlot={streakSlot}
        onHome={() => void navigate('/')}
        onShop={() => void navigate('/shop')}
        onProfile={cosmeticsOn ? () => void navigate('/profile') : undefined}
        xpFrameColor={xpFrameColor}
        xpFrameIconUrl={xpFrameIconUrl}
        onSettings={() => void navigate('/settings')}
        settingsLabel={t('settings.title')}
      />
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
