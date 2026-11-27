import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { BonusBundleDisplayItem, ShopBundleMode } from '../services/index.js';
import { isPurchaseDisabled } from '../services/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { BonusCardMedallion, BonusCardTopRow } from './ShopBonusCardParts.js';
import { ShopBuyButton } from './ShopBuyButton.js';
import styles from './ShopStyles.module.scss';

export interface ShopBonusCardProps {
  readonly entry: BonusBundleDisplayItem;
  readonly bundleMode: ShopBundleMode;
  readonly walletCoins: number;
  readonly ownedCount: number;
  readonly isArmed: boolean;
  readonly isHighlighted?: boolean;
  readonly isPurchasing?: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

const CARD_SX = {
  p: 1.5,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
} as const;
const DESC_SX = { display: 'block', lineHeight: 1.3, mt: 0.35, minHeight: 32 } as const;

function BonusCardBody({
  entry,
  isPack,
  ownedCount,
}: {
  readonly entry: BonusBundleDisplayItem;
  readonly isPack: boolean;
  readonly ownedCount: number;
}): ReactNode {
  const { t } = useTranslation();
  const { item, bonusId, savedAmount } = entry;
  return (
    <Box>
      <BonusCardTopRow bonusId={bonusId} itemId={item.id} ownedCount={ownedCount} />
      <BonusCardMedallion
        icon={item.icon}
        bonusId={bonusId}
        isPack={isPack}
        savedAmount={savedAmount}
      />
      <Typography variant="subtitle2" fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
        {t(item.titleKey)}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={DESC_SX}>
        {t(item.descriptionKey)}
      </Typography>
    </Box>
  );
}

export function ShopBonusCard(props: ShopBonusCardProps): ReactNode {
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
      sx={CARD_SX}
    >
      <BonusCardBody entry={entry} isPack={isPack} ownedCount={ownedCount} />
      <Box sx={{ mt: 1.25 }}>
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
