import type { ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useEconomy } from '../../economy/index.js';
import { useMotifs } from '../../motifs/index.js';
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
  if (params.hasDiscoveredAny) {
    items.push(<MapCarnetSidebarItem key="carnet" />);
  }
  if (params.shopActive) {
    items.push(<MapShopSidebarItem key="shop" />);
  }
  if (params.profileActive) {
    items.push(<MapProfileSidebarItem key="profile" />);
  }
  return items;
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

  const sanctuaryChapter = isFeatureEnabled('sanctuaries') ? activeChapterId : null;
  const sanctuaryColorKey = activeChapterColorKey ?? sanctuaryChapter;
  const shopActive = isShopUnlocked ?? economy.isShopUnlocked;
  const profileActive = isFeatureEnabled('cosmetics');
  const items = buildSidebarChildren({
    sanctuaryChapter,
    sanctuaryColorKey,
    hasDiscoveredAny,
    shopActive,
    profileActive,
  });
  if (items.length === 0) return null;

  return (
    <Paper elevation={0} sx={SIDEBAR_SX} data-testid="map-sidebar">
      {items}
    </Paper>
  );
}
