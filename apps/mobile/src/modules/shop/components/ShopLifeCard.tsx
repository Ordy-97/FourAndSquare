import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useTranslation } from 'react-i18next';
import type { ShopItemConfig } from '../config/index.js';
import { isBestValueLife, isPurchaseDisabled } from '../services/index.js';
import { ShopBuyButton } from './ShopBuyButton.js';
import styles from './ShopStyles.module.scss';

export interface ShopLifeCardProps {
  readonly item: ShopItemConfig;
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly isArmed: boolean;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

const MEDALLION_SX = {
  height: 60,
  width: '100%',
  mb: 1,
  bgcolor: 'var(--fas-shop-coral-soft)',
  border: '1px solid',
  borderColor: 'var(--fas-shop-coral-border)',
} as const;
const CARD_SX = {
  p: 1.5,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  position: 'relative',
} as const;
const BEST_VALUE_SX = {
  position: 'absolute',
  top: -8,
  right: 10,
  px: 0.9,
  py: 0.2,
  borderRadius: 999,
  bgcolor: 'var(--fas-shop-gold-badge-bg)',
  color: 'var(--fas-shop-gold-badge-text)',
  fontSize: '0.6rem',
  fontWeight: 900,
  zIndex: 2,
  boxShadow: 1,
} as const;
const DESC_SX = { display: 'block', lineHeight: 1.3, mt: 0.35, minHeight: 28 } as const;

function LifeCardMedallion({ isFullType }: { readonly isFullType: boolean }): ReactNode {
  return (
    <Box className={styles.bonusMedallion} sx={MEDALLION_SX}>
      {isFullType ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, color: 'secondary.main' }}>
          <FavoriteIcon sx={{ fontSize: 22, opacity: 0.75 }} />
          <FavoriteIcon sx={{ fontSize: 32 }} />
          <FavoriteIcon sx={{ fontSize: 22, opacity: 0.75 }} />
        </Box>
      ) : (
        <FavoriteIcon sx={{ fontSize: 34, color: 'secondary.main' }} />
      )}
    </Box>
  );
}

function LifeCardBody({ item }: { readonly item: ShopItemConfig }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <LifeCardMedallion isFullType={item.type === 'full_lives'} />
      <Typography variant="subtitle2" fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
        {t(item.titleKey)}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={DESC_SX}>
        {t(item.descriptionKey)}
      </Typography>
    </Box>
  );
}

export function ShopLifeCard(props: ShopLifeCardProps): ReactNode {
  const { t } = useTranslation();
  const { item, walletCoins, currentLives, isArmed, isPurchasing, onPurchase } = props;
  const isFull = currentLives >= 5;
  const disabled = isPurchaseDisabled(item, walletCoins, currentLives) || isPurchasing;

  return (
    <Box
      component="article"
      data-testid={`shop-card-${item.id}`}
      className={styles.fasCard}
      sx={CARD_SX}
    >
      {isBestValueLife(item, currentLives) && (
        <Box component="span" sx={BEST_VALUE_SX}>
          {t('shop.bestValue')}
        </Box>
      )}
      <LifeCardBody item={item} />
      <Box sx={{ mt: 1.25 }}>
        <ShopBuyButton
          item={item}
          variant="coral"
          disabled={disabled}
          isFull={isFull}
          isArmed={isArmed}
          onPurchase={onPurchase}
        />
      </Box>
    </Box>
  );
}
