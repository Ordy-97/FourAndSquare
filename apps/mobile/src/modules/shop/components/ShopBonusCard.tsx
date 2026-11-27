import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { BonusBundleDisplayItem, ShopBundleMode } from '../services/index.js';
import { isPurchaseDisabled } from '../services/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { ShopBuyButton } from './ShopBuyButton.js';
import { ShopItemIcon } from './ShopItemIcon.js';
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

function BonusCardTopRow({
  bonusId,
  itemId,
  ownedCount,
}: {
  readonly bonusId: BonusId;
  readonly itemId: string;
  readonly ownedCount: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 0.5,
        mb: 1,
      }}
    >
      <Box
        component="span"
        sx={{
          fontSize: '0.6rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          px: 0.75,
          py: 0.25,
          borderRadius: '6px',
          bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
          color: `var(--mui-palette-bonuses-${bonusId}-main)`,
          whiteSpace: 'nowrap',
        }}
      >
        {t(`shop.tags.${bonusId}`)}
      </Box>
      <Box
        component="span"
        data-testid={`shop-owned-${itemId}`}
        sx={{
          px: 0.85,
          py: 0.25,
          borderRadius: 999,
          fontSize: '0.65rem',
          fontWeight: 800,
          bgcolor: 'var(--fas-shop-surface-muted)',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        ×{ownedCount}
      </Box>
    </Box>
  );
}

function BonusCardMedallion({
  icon,
  bonusId,
  isPack,
  savedAmount,
}: {
  readonly icon: string;
  readonly bonusId: BonusId;
  readonly isPack: boolean;
  readonly savedAmount: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ position: 'relative', mb: 1.25 }}>
      <Box
        className={styles.bonusMedallion}
        sx={{
          height: 64,
          width: '100%',
          bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
          border: '1px solid',
          borderColor: `var(--mui-palette-bonuses-${bonusId}-border)`,
        }}
      >
        <ShopItemIcon
          name={icon}
          fontSize="large"
          sx={{ fontSize: 34, color: `var(--mui-palette-bonuses-${bonusId}-main)` }}
        />
      </Box>
      {isPack && (
        <Box
          component="span"
          sx={{
            position: 'absolute',
            bottom: -7,
            right: 6,
            px: 0.75,
            py: 0.2,
            borderRadius: '6px',
            bgcolor: 'var(--fas-shop-gold-badge-bg)',
            color: 'var(--fas-shop-gold-badge-text)',
            fontSize: '0.6rem',
            fontWeight: 900,
            boxShadow: 1,
          }}
        >
          ×3 · {t('shop.saveLabel', { amount: savedAmount })}
        </Box>
      )}
    </Box>
  );
}

export function ShopBonusCard({
  entry,
  bundleMode,
  walletCoins,
  ownedCount,
  isArmed,
  isHighlighted = false,
  isPurchasing = false,
  onPurchase,
}: ShopBonusCardProps): ReactNode {
  const { t } = useTranslation();
  const { item, bonusId, unitPriceTotal, savedAmount } = entry;
  const isPack = bundleMode === 'x3';
  const disabled = isPurchaseDisabled(item, walletCoins, 0) || isPurchasing;
  const cardCls = isHighlighted ? `${styles.fasCard} ${styles.highlightPulse}` : styles.fasCard;

  return (
    <Box
      component="article"
      id={`shop-card-${bonusId}`}
      data-testid={`shop-card-${item.id}`}
      className={cardCls}
      sx={{ p: 1.5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
    >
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
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3, mt: 0.35, minHeight: 32 }}
        >
          {t(item.descriptionKey)}
        </Typography>
      </Box>
      <Box sx={{ mt: 1.25 }}>
        <ShopBuyButton
          item={item}
          variant={isPack ? 'gold' : 'primary'}
          disabled={disabled}
          isArmed={isArmed}
          unitPriceTotal={isPack ? unitPriceTotal : undefined}
          onPurchase={onPurchase}
        />
      </Box>
    </Box>
  );
}
