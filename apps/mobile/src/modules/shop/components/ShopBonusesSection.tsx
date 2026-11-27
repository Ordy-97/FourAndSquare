import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ExtensionOutlinedIcon from '@mui/icons-material/ExtensionOutlined';
import { useTranslation } from 'react-i18next';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { getBonusBundleItems, type ShopBundleMode } from '../services/index.js';
import { ShopBonusCard } from './ShopBonusCard.js';
import { ShopFeaturedBonusCard } from './ShopFeaturedBonusCard.js';

export interface ShopBonusesSectionProps {
  readonly bonuses: readonly ShopItemConfig[];
  readonly packs: readonly ShopItemConfig[];
  readonly bundleMode: ShopBundleMode;
  readonly walletCoins: number;
  readonly bonusInventory: BonusInventory;
  readonly pendingConfirmKey: string | null;
  readonly highlightedBonusId: BonusId | null;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

function BonusesSectionHeader({ count }: { readonly count: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        mb: 1.25,
        px: 0.25,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <ExtensionOutlinedIcon sx={{ fontSize: 19, color: 'primary.main' }} />
        <Typography
          variant="subtitle2"
          fontWeight={800}
          sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
        >
          {t('shop.secBonusesTitle')}
        </Typography>
      </Box>
      <Box
        component="span"
        sx={{
          fontSize: '0.68rem',
          fontWeight: 700,
          px: 1,
          py: 0.25,
          borderRadius: 999,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.secondary',
        }}
      >
        {t('shop.secBonusesBadge', { count })}
      </Box>
    </Box>
  );
}

export function ShopBonusesSection(props: ShopBonusesSectionProps): ReactNode {
  const entries = getBonusBundleItems(props.bonuses, props.packs, props.bundleMode);

  return (
    <Box component="section" sx={{ mb: 3 }}>
      <BonusesSectionHeader count={entries.length} />
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        {entries.map((entry) => {
          const ownedCount = props.bonusInventory[entry.bonusId] ?? 0;
          const isArmed = props.pendingConfirmKey === entry.item.id;
          const isHighlighted = props.highlightedBonusId === entry.bonusId;
          const Card = entry.isFeatured ? ShopFeaturedBonusCard : ShopBonusCard;
          return (
            <Card
              key={entry.bonusId}
              entry={entry}
              bundleMode={props.bundleMode}
              walletCoins={props.walletCoins}
              ownedCount={ownedCount}
              isArmed={isArmed}
              isHighlighted={isHighlighted}
              isPurchasing={props.isPurchasing}
              onPurchase={props.onPurchase}
            />
          );
        })}
      </Box>
    </Box>
  );
}
