import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { getItemInventoryCount } from '../services/index.js';
import { ShopItemCard } from './ShopItemCard.js';

export interface ShopSectionProps {
  readonly titleKey: string;
  readonly items: readonly ShopItemConfig[];
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly bonusInventory: BonusInventory;
  readonly onPurchase: (item: ShopItemConfig) => void;
  readonly isPurchasing?: boolean;
}

export function ShopSection({
  titleKey,
  items,
  walletCoins,
  currentLives,
  bonusInventory,
  onPurchase,
  isPurchasing = false,
}: ShopSectionProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="overline"
        sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 1, px: 0.5 }}
      >
        {t(titleKey)}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
        {items.map((item) => (
          <ShopItemCard
            key={item.id}
            item={item}
            walletCoins={walletCoins}
            currentLives={currentLives}
            ownedCount={getItemInventoryCount(item, bonusInventory)}
            onPurchase={onPurchase}
            isPurchasing={isPurchasing}
          />
        ))}
      </Box>
    </Box>
  );
}
