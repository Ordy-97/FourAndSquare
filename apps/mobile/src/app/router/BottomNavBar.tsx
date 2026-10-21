import type { ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Badge from '@mui/material/Badge';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEconomy } from '../../modules/economy/index.js';

function getActiveTab(pathname: string): string {
  if (pathname.startsWith('/arena')) return '/arena';
  if (pathname.startsWith('/lounge')) return '/lounge';
  if (pathname.startsWith('/season')) return '/season';
  if (pathname.startsWith('/shop')) return '/shop';
  return '/';
}

function ArenaNavAction({ isUnlocked }: { readonly isUnlocked: boolean }): ReactNode {
  const { t } = useTranslation();
  const icon = !isUnlocked ? (
    <Badge badgeContent={<LockOutlinedIcon sx={{ fontSize: 12 }} />} color="warning">
      <ShieldOutlinedIcon />
    </Badge>
  ) : (
    <ShieldOutlinedIcon />
  );
  return <BottomNavigationAction value="/arena" label={t('nav.arena')} icon={icon} />;
}

function NavigationActions({ isArenaUnlocked }: { readonly isArenaUnlocked: boolean }): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <BottomNavigationAction value="/" label={t('nav.map')} icon={<MapOutlinedIcon />} />
      <ArenaNavAction isUnlocked={isArenaUnlocked} />
      <BottomNavigationAction
        value="/lounge"
        label={t('nav.lounge')}
        icon={<GroupsOutlinedIcon />}
      />
      <BottomNavigationAction
        value="/season"
        label={t('nav.season')}
        icon={<WorkspacePremiumOutlinedIcon />}
      />
      <BottomNavigationAction
        value="/shop"
        label={t('nav.shop')}
        icon={<StorefrontOutlinedIcon />}
      />
    </>
  );
}

const paperSx = {
  position: 'fixed' as const,
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 1100,
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
};

export function BottomNavBar(): ReactNode {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isArenaUnlocked } = useEconomy();
  if (location.pathname.startsWith('/adventure/play')) {
    return null;
  }
  const activeTab = getActiveTab(location.pathname);

  return (
    <Paper elevation={4} component="nav" aria-label={t('nav.ariaNavLabel')} sx={paperSx}>
      <BottomNavigation
        showLabels
        value={activeTab}
        onChange={(_, val: string) => {
          void navigate(val);
        }}
      >
        <NavigationActions isArenaUnlocked={isArenaUnlocked} />
      </BottomNavigation>
    </Paper>
  );
}
