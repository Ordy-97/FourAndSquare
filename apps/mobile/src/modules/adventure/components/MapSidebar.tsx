import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { useMotifs } from '../../motifs/index.js';
import { MapRewardsSidebarItem } from '../../rewards/index.js';
import { MapProfileSidebarItem } from './MapProfileSidebarItem.js';
import {
  MapCarnetSidebarItem,
  MapSanctuarySidebarItem,
  MapShopSidebarItem,
} from './MapSidebarItems.js';
import { SIDEBAR_SX } from './mapSidebarStyles.js';

export interface MapSidebarProps {
  readonly isShopUnlocked?: boolean;
  readonly activeChapterId?: string | null;
  readonly activeChapterColorKey?: string | null;
  readonly hidden?: boolean;
}

const COLUMN_SX = {
  position: 'fixed',
  top: SIDEBAR_SX.top,
  right: SIDEBAR_SX.right,
  zIndex: SIDEBAR_SX.zIndex,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.75,
} as const;

function buildSidebarChildren(params: {
  readonly sanctuaryChapter: string | null;
  readonly sanctuaryColorKey: string | null;
  readonly hasDiscoveredAny: boolean;
  readonly shopActive: boolean;
  readonly profileActive: boolean;
}): readonly ReactNode[] {
  const items: ReactNode[] = [];
  if (params.sanctuaryChapter) {
    items.push(
      <MapSanctuarySidebarItem
        key="sanctuary"
        chapterId={params.sanctuaryChapter}
        colorKey={params.sanctuaryColorKey}
      />,
    );
  }
  if (params.hasDiscoveredAny) items.push(<MapCarnetSidebarItem key="carnet" />);
  if (params.shopActive) items.push(<MapShopSidebarItem key="shop" />);
  if (params.profileActive) items.push(<MapProfileSidebarItem key="profile" />);
  return items;
}

function SidebarColumnWithRewards({ items }: { readonly items: readonly ReactNode[] }): ReactNode {
  return (
    <Box data-testid="map-sidebar-column" sx={COLUMN_SX}>
      <MapRewardsSidebarItem />
      {items.length > 0 ? (
        <Paper
          elevation={0}
          sx={{ ...SIDEBAR_SX, position: 'static', top: 'auto', right: 'auto' }}
          data-testid="map-sidebar"
        >
          {items}
        </Paper>
      ) : null}
    </Box>
  );
}

export function MapSidebar({
  isShopUnlocked,
  activeChapterId = 'chapter-1',
  activeChapterColorKey,
  hidden = false,
}: MapSidebarProps): ReactNode {
  const economy = useEconomy();
  const { hasDiscoveredAny } = useMotifs();
  if (hidden) return null;

  const rewardsActive = isFeatureEnabled('rewards');
  const sanctuaryChapter = isFeatureEnabled('sanctuaries') ? activeChapterId : null;
  const items = buildSidebarChildren({
    sanctuaryChapter,
    sanctuaryColorKey: activeChapterColorKey ?? sanctuaryChapter,
    hasDiscoveredAny,
    shopActive: isShopUnlocked ?? economy.isShopUnlocked,
    profileActive: isFeatureEnabled('cosmetics'),
  });
  if (items.length === 0 && !rewardsActive) return null;
  if (rewardsActive) return <SidebarColumnWithRewards items={items} />;
  return (
    <Paper elevation={0} sx={SIDEBAR_SX} data-testid="map-sidebar">
      {items}
    </Paper>
  );
}
