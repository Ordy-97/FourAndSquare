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
import { ShopItemIcon } from './ShopItemIcon.js';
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

const OWNED_BADGE_SX = {
  position: 'absolute',
  top: -6,
  right: -6,
  px: 0.7,
  py: 0.15,
  borderRadius: 999,
  fontSize: '0.62rem',
  fontWeight: 800,
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: 1,
} as const;

function FeaturedMedallion({
  icon,
  bonusId,
  itemId,
  ownedCount,
}: {
  readonly icon: string;
  readonly bonusId: string;
  readonly itemId: string;
  readonly ownedCount: number;
}): ReactNode {
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      <Box
        className={styles.bonusMedallion}
        sx={{
          width: 60,
          height: 60,
          bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
          border: '2px solid',
          borderColor: `var(--mui-palette-bonuses-${bonusId}-border)`,
        }}
      >
        <ShopItemIcon
          name={icon}
          fontSize="large"
          sx={{ fontSize: 32, color: `var(--mui-palette-bonuses-${bonusId}-main)` }}
        />
      </Box>
      <Box component="span" data-testid={`shop-owned-${itemId}`} sx={OWNED_BADGE_SX}>
        ×{ownedCount}
      </Box>
    </Box>
  );
}

function FeaturedTags({
  bonusId,
  isPack,
  savedAmount,
}: {
  readonly bonusId: string;
  readonly isPack: boolean;
  readonly savedAmount: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5, mb: 0.35 }}>
      <Box
        component="span"
        sx={{
          fontSize: '0.6rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          px: 0.7,
          py: 0.2,
          borderRadius: '6px',
          bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
          color: `var(--mui-palette-bonuses-${bonusId}-main)`,
        }}
      >
        {t(`shop.tags.${bonusId}`)}
      </Box>
      <Box
        component="span"
        sx={{
          fontSize: '0.6rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          px: 0.7,
          py: 0.2,
          borderRadius: '6px',
          bgcolor: 'var(--fas-shop-gold-badge-bg)',
          color: 'var(--fas-shop-gold-badge-text)',
        }}
      >
        {t('shop.eliteTag')}
      </Box>
      {isPack && (
        <Box
          component="span"
          sx={{
            fontSize: '0.6rem',
            fontWeight: 800,
            px: 0.7,
            py: 0.2,
            borderRadius: '6px',
            bgcolor: 'var(--fas-shop-emerald-soft)',
            color: 'var(--fas-shop-emerald-text)',
          }}
        >
          {t('shop.saveLabel', { amount: savedAmount })}
        </Box>
      )}
    </Box>
  );
}

function getCardClass(isHighlighted: boolean): string {
  const base = styles.fasCard ?? '';
  return isHighlighted ? `${base} ${styles.highlightPulse ?? ''}` : base;
}

export function ShopFeaturedBonusCard(props: ShopFeaturedBonusCardProps): ReactNode {
  const { t } = useTranslation();
  const { entry, bundleMode, walletCoins, ownedCount, isArmed, onPurchase } = props;
  const { item, bonusId, unitPriceTotal, savedAmount } = entry;
  const isPack = bundleMode === 'x3';
  const disabled = isPurchaseDisabled(item, walletCoins, 0) || Boolean(props.isPurchasing);

  return (
    <Box
      component="article"
      id={`shop-card-${bonusId}`}
      data-testid={`shop-card-${item.id}`}
      className={getCardClass(Boolean(props.isHighlighted))}
      sx={{ gridColumn: '1 / -1', p: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}
    >
      <FeaturedMedallion
        icon={item.icon}
        bonusId={bonusId}
        itemId={item.id}
        ownedCount={ownedCount}
      />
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
      <Box sx={{ flexShrink: 0, width: 108 }}>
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
