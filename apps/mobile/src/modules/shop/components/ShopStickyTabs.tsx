import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { useTranslation } from 'react-i18next';

export type ShopTabId = 'offers' | 'chests' | 'bonuses' | 'lives';

export interface ShopStickyTabsProps {
  readonly tabs: readonly ShopTabId[];
  readonly activeTab: ShopTabId;
  readonly onSelectTab: (tab: ShopTabId) => void;
}

const STICKY_BAR_SX = {
  position: 'sticky',
  top: 0,
  zIndex: 20,
  display: 'flex',
  gap: 0.75,
  py: 1,
  mb: 1.5,
  bgcolor: 'background.default',
  overflowX: 'auto',
} as const;

const TAB_BASE_SX = {
  minHeight: 40,
  px: 1.75,
  borderRadius: '999px',
  fontWeight: 800,
  fontSize: '0.82rem',
  whiteSpace: 'nowrap',
  border: '1px solid',
  flexShrink: 0,
} as const;

export function ShopStickyTabs({ tabs, activeTab, onSelectTab }: ShopStickyTabsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box role="tablist" data-testid="shop-sticky-tabs" sx={STICKY_BAR_SX}>
      {tabs.map((tab) => {
        const selected = tab === activeTab;
        return (
          <ButtonBase
            key={tab}
            role="tab"
            aria-selected={selected}
            data-testid={`shop-tab-${tab}`}
            onClick={() => onSelectTab(tab)}
            sx={{
              ...TAB_BASE_SX,
              bgcolor: selected ? 'text.primary' : 'background.paper',
              color: selected ? 'background.paper' : 'text.primary',
              borderColor: selected ? 'text.primary' : 'divider',
            }}
          >
            {t(`shop.tabs.${tab}`)}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
