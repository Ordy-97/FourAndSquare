import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import {
  isPurchaseDisabled,
  type BonusBundleDisplayItem,
  type ShopBundleMode,
} from '../services/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { ShopBuyButton } from './ShopBuyButton.js';
import { FeaturedMedallion, FeaturedTags } from './ShopFeaturedParts.js';
import styles from './ShopStyles.module.scss';

export interface ShopFeaturedBonusCardProps {
  readonly entry: BonusBundleDisplayItem;
  readonly bundleMode: ShopBundleMode;
  readonly walletCoins: number;
  readonly ownedCount: number;
  readonly isArmed: boolean;
  readonly isHighlighted?: boolean;
  readonly isPurchasing?: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

const FEATURED_CARD_SX = {
  gridColumn: '1 / -1',
  p: 1.5,
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
} as const;

function FeaturedCardBody({
  entry,
  isPack,
}: {
  readonly entry: BonusBundleDisplayItem;
  readonly isPack: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const { item, bonusId, savedAmount } = entry;
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <FeaturedTags bonusId={bonusId} isPack={isPack} savedAmount={savedAmount} />
      <Typography variant="subtitle2" fontWeight={800} noWrap>
        {t(item.titleKey)} {isPack ? '×3' : ''}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', lineHeight: 1.25 }}
      >
        {t(item.descriptionKey)}
      </Typography>
    </Box>
  );
}

export function ShopFeaturedBonusCard(props: ShopFeaturedBonusCardProps): ReactNode {
  const { entry, bundleMode, walletCoins, ownedCount, isArmed, onPurchase } = props;
  const isPack = bundleMode === 'x3';
  const disabled = isPurchaseDisabled(entry.item, walletCoins, 0) || Boolean(props.isPurchasing);
  const baseCls = styles.fasCard ?? '';
  const cardCls = props.isHighlighted ? `${baseCls} ${styles.highlightPulse ?? ''}` : baseCls;

  return (
    <Box
      component="article"
      id={`shop-card-${entry.bonusId}`}
      data-testid={`shop-card-${entry.item.id}`}
      className={cardCls}
      sx={FEATURED_CARD_SX}
    >
      <FeaturedMedallion
        icon={entry.item.icon}
        bonusId={entry.bonusId}
        itemId={entry.item.id}
        ownedCount={ownedCount}
      />
      <FeaturedCardBody entry={entry} isPack={isPack} />
      <Box sx={{ flexShrink: 0, width: 108 }}>
        <ShopBuyButton
          item={entry.item}
          variant={isPack ? 'gold' : 'primary'}
          disabled={disabled}
          isArmed={isArmed}
          unitPriceTotal={isPack ? entry.unitPriceTotal : undefined}
          onPurchase={onPurchase}
        />
      </Box>
    </Box>
  );
}
