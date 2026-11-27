import type { ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Badge from '@mui/material/Badge';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEconomy } from '../../modules/economy/index.js';
import { useBottomNavHeight } from '../../shared/hooks/index.js';

interface TabConfig {
  readonly value: string;
  readonly labelKey: string;
  readonly icon: ReactNode;
  readonly testId: string;
  readonly dataTour?: string;
}

function getActiveTab(pathname: string): string {
  if (pathname.startsWith('/shop')) return '/shop';
  if (pathname.startsWith('/arena')) return '/arena';
  if (pathname.startsWith('/lounge')) return '/lounge';
  return '/';
}

function buildShopIcon(isUnlocked: boolean): ReactNode {
  if (isUnlocked) return <StorefrontOutlinedIcon />;
  return (
    <Badge badgeContent={<LockOutlinedIcon sx={{ fontSize: 12 }} />} color="warning">
      <StorefrontOutlinedIcon />
    </Badge>
  );
}

function buildArenaIcon(isUnlocked: boolean): ReactNode {
  if (isUnlocked) return <ShieldOutlinedIcon />;
  return (
    <Badge badgeContent={<LockOutlinedIcon sx={{ fontSize: 12 }} />} color="warning">
      <ShieldOutlinedIcon />
    </Badge>
  );
}

function buildTabs(isArenaUnlocked: boolean, isShopUnlocked: boolean): readonly TabConfig[] {
  return [
    { value: '/', labelKey: 'nav.map', icon: <MapOutlinedIcon />, testId: 'bottom-nav-map' },
    {
      value: '/arena',
      labelKey: 'nav.arena',
      icon: buildArenaIcon(isArenaUnlocked),
      testId: 'bottom-nav-arena',
    },
    {
      value: '/lounge',
      labelKey: 'nav.lounge',
      icon: <GroupsOutlinedIcon />,
      testId: 'bottom-nav-lounge',
    },
    {
      value: '/shop',
      labelKey: 'nav.shop',
      icon: buildShopIcon(isShopUnlocked),
      testId: 'bottom-nav-shop',
      dataTour: 'shop-unlock-tab',
    },
  ];
}

const paperSx = {
  position: 'fixed' as const,
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 1100,
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  pb: 'calc(env(safe-area-inset-bottom, 0px) + 4px)',
};

function shouldHideNav(pathname: string): boolean {
  return (
    pathname.startsWith('/adventure/play') ||
    pathname.startsWith('/arena/play') ||
    pathname === '/settings'
  );
}

export function BottomNavBar(): ReactNode {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isArenaUnlocked, isShopUnlocked } = useEconomy();
  const navRef = useBottomNavHeight();

  if (shouldHideNav(location.pathname)) return null;
  const activeTab = getActiveTab(location.pathname);
  const tabs = buildTabs(isArenaUnlocked, isShopUnlocked);

  return (
    <Paper
      ref={navRef}
      elevation={4}
      component="nav"
      aria-label={t('nav.ariaNavLabel')}
      sx={paperSx}
    >
      <BottomNavigation
        showLabels
        value={activeTab}
        onChange={(_, val: string) => {
          void navigate(val);
        }}
      >
        {tabs.map((tab) => (
          <BottomNavigationAction
            key={tab.value}
            data-testid={tab.testId}
            data-tour={tab.dataTour}
            value={tab.value}
            label={t(tab.labelKey)}
            icon={tab.icon}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
