import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CheckIcon from '@mui/icons-material/Check';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import type { ShopItemConfig } from '../config/index.js';
import styles from './ShopStyles.module.scss';

export type BuyButtonVariant = 'primary' | 'gold' | 'coral';

export interface ShopBuyButtonProps {
  readonly item: ShopItemConfig;
  readonly variant: BuyButtonVariant;
  readonly disabled: boolean;
  readonly isFull?: boolean;
  readonly isArmed: boolean;
  readonly unitPriceTotal?: number;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

function getButtonClassName(
  disabled: boolean,
  isArmed: boolean,
  variant: BuyButtonVariant,
): string {
  const base = styles.btnTactile ?? '';
  if (disabled) return base;
  if (isArmed) return `${base} ${styles.btnConfirmInline ?? ''}`;
  if (variant === 'gold') return `${base} ${styles.btnGold ?? ''}`;
  if (variant === 'coral') return `${base} ${styles.btnCoral ?? ''}`;
  return `${base} ${styles.btnPrimary ?? ''}`;
}

function PriceButtonContent({
  cost,
  disabled,
  variant,
  unitPriceTotal,
}: {
  readonly cost: number;
  readonly disabled: boolean;
  readonly variant: BuyButtonVariant;
  readonly unitPriceTotal?: number;
}): ReactNode {
  const coinColor = disabled
    ? 'inherit'
    : variant === 'gold'
      ? 'var(--fas-shop-btn-gold-text)'
      : 'var(--fas-shop-gold-badge-bg)';
  return (
    <>
      {unitPriceTotal !== undefined && (
        <Box
          component="span"
          sx={{ fontSize: '0.68rem', textDecoration: 'line-through', opacity: 0.7 }}
        >
          {unitPriceTotal}
        </Box>
      )}
      <MonetizationOnIcon sx={{ fontSize: 16, color: coinColor }} />
      <Box
        component="span"
        sx={{ fontSize: '0.82rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}
      >
        {cost}
      </Box>
    </>
  );
}

function BuyButtonContent(props: Omit<ShopBuyButtonProps, 'onPurchase'>): ReactNode {
  const { t } = useTranslation();
  if (props.isFull) {
    return (
      <>
        <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />
        <Box component="span" sx={{ fontSize: '0.75rem' }}>
          {t('shop.fullBtn')}
        </Box>
      </>
    );
  }
  if (props.isArmed) {
    return (
      <>
        <CheckIcon sx={{ fontSize: 16 }} />
        <Box component="span" sx={{ fontSize: '0.75rem' }}>
          {t('shop.confirmBtn')} · {props.item.cost}
        </Box>
        <Box component="span" className={styles.confirmProgressBar} />
      </>
    );
  }
  return (
    <PriceButtonContent
      cost={props.item.cost}
      disabled={props.disabled}
      variant={props.variant}
      unitPriceTotal={props.unitPriceTotal}
    />
  );
}

export function ShopBuyButton(props: ShopBuyButtonProps): ReactNode {
  const { t } = useTranslation();
  const { item, variant, disabled, isFull = false, isArmed, unitPriceTotal, onPurchase } = props;
  return (
    <ButtonBase
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onPurchase(item, e.currentTarget.getBoundingClientRect());
      }}
      data-testid={`shop-buy-${item.id}`}
      aria-label={`${t(item.titleKey)} ${item.cost}`}
      className={getButtonClassName(disabled, isArmed, variant)}
      sx={{ width: '100%', minHeight: 44, px: 1, py: 0.85 }}
    >
      <BuyButtonContent
        item={item}
        variant={variant}
        disabled={disabled}
        isFull={isFull}
        isArmed={isArmed}
        unitPriceTotal={unitPriceTotal}
      />
    </ButtonBase>
  );
}
