import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { getBonusBundleItems, type ShopBundleMode } from '../services/index.js';
import { ShopItemIcon } from './ShopItemIcon.js';

export interface ShopBonusesSectionProps {
  readonly bonuses: readonly ShopItemConfig[];
  readonly packs: readonly ShopItemConfig[];
  readonly bundleMode: ShopBundleMode;
  readonly onChangeMode: (mode: ShopBundleMode) => void;
  readonly walletCoins: number;
  readonly bonusInventory: BonusInventory;
  readonly pendingConfirmKey: string | null;
  readonly highlightedBonusId: BonusId | null;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

const TOGGLE_WRAP_SX = {
  display: 'inline-flex',
  p: 0.35,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-neutral-bg)',
  border: '1px solid',
  borderColor: 'divider',
} as const;
const CARD_SX = {
  borderRadius: '18px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: 'var(--fas-rewards-card-shadow)',
  overflow: 'hidden',
} as const;
const PRICE_BTN_SX = {
  minWidth: 74,
  minHeight: 40,
  px: 1.25,
  borderRadius: '999px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.4,
  fontWeight: 800,
  fontSize: '0.84rem',
  border: '1.5px solid var(--fas-rewards-gold-border)',
  bgcolor: 'var(--fas-rewards-gold-soft)',
  color: 'var(--fas-rewards-gold-text)',
  flexShrink: 0,
} as const;

function ModeToggle({
  mode,
  onChange,
}: {
  readonly mode: ShopBundleMode;
  readonly onChange: (m: ShopBundleMode) => void;
}): ReactNode {
  const { t } = useTranslation();
  const sx = (active: boolean) => ({
    px: 1.1,
    py: 0.45,
    minHeight: 32,
    borderRadius: '999px',
    fontSize: '0.7rem',
    fontWeight: 800,
    bgcolor: active ? 'background.paper' : 'transparent',
    color: active ? 'text.primary' : 'text.secondary',
    boxShadow: active ? 1 : 0,
  });
  return (
    <Box sx={TOGGLE_WRAP_SX}>
      <ButtonBase data-testid="shop-mode-x1" onClick={() => onChange('x1')} sx={sx(mode === 'x1')}>
        {t('shop.modeSingleShort')}
      </ButtonBase>
      <ButtonBase data-testid="shop-mode-x3" onClick={() => onChange('x3')} sx={sx(mode === 'x3')}>
        {t('shop.modePackShort')}
      </ButtonBase>
    </Box>
  );
}

function BonusRowPriceBtn(p: {
  readonly item: ShopItemConfig;
  readonly canAfford: boolean;
  readonly isArmed: boolean;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  const sx = p.isArmed
    ? {
        ...PRICE_BTN_SX,
        bgcolor: 'var(--fas-rewards-success-main)',
        borderColor: 'var(--fas-rewards-success-dark)',
        color: 'var(--fas-rewards-white)',
      }
    : { ...PRICE_BTN_SX, opacity: p.canAfford ? 1 : 0.5 };
  return (
    <ButtonBase
      disabled={p.isPurchasing || (!p.canAfford && !p.isArmed)}
      data-testid={`shop-buy-${p.item.id}`}
      onClick={(e) => p.onPurchase(p.item, e.currentTarget.getBoundingClientRect())}
      sx={sx}
    >
      {p.isArmed ? (
        `${t('shop.confirmBtn')} · ${p.item.cost}`
      ) : (
        <>
          <MonetizationOnIcon sx={{ fontSize: 16, color: 'var(--fas-rewards-gold-border)' }} />
          {p.item.cost}
        </>
      )}
    </ButtonBase>
  );
}

function BonusRowItem(p: {
  readonly bonusId: BonusId;
  readonly item: ShopItemConfig;
  readonly ownedCount: number;
  readonly walletCoins: number;
  readonly isArmed: boolean;
  readonly isHighlighted: boolean;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      id={`shop-card-${p.bonusId}`}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        p: 1.25,
        bgcolor: p.isHighlighted ? 'var(--fas-rewards-xp-soft)' : 'transparent',
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,
          borderRadius: '12px',
          bgcolor: `var(--mui-palette-bonuses-${p.bonusId}-soft)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <ShopItemIcon
          name={p.item.icon}
          sx={{ color: `var(--mui-palette-bonuses-${p.bonusId}-main)` }}
        />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>
            {t(p.item.titleKey)}
          </Typography>
          <Typography
            variant="caption"
            data-testid={`shop-owned-${p.item.id}`}
            sx={{ color: 'text.secondary', fontWeight: 700 }}
          >
            ×{p.ownedCount}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
          {t(p.item.descriptionKey)}
        </Typography>
      </Box>
      <BonusRowPriceBtn
        item={p.item}
        canAfford={p.walletCoins >= p.item.cost}
        isArmed={p.isArmed}
        isPurchasing={p.isPurchasing}
        onPurchase={p.onPurchase}
      />
    </Box>
  );
}

export function ShopBonusesSection(props: ShopBonusesSectionProps): ReactNode {
  const { t } = useTranslation();
  const entries = getBonusBundleItems(props.bonuses, props.packs, props.bundleMode);
  return (
    <Box component="section" id="shop-sec-bonuses" sx={{ mb: 2.5, scrollMarginTop: 64 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
          gap: 1,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {t('shop.tabs.bonuses')}
        </Typography>
        <ModeToggle mode={props.bundleMode} onChange={props.onChangeMode} />
      </Box>
      <Box sx={CARD_SX}>
        {entries.map((entry, idx) => (
          <Box key={entry.bonusId}>
            {idx > 0 ? <Divider /> : null}
            <BonusRowItem
              bonusId={entry.bonusId}
              item={entry.item}
              ownedCount={props.bonusInventory[entry.bonusId] ?? 0}
              walletCoins={props.walletCoins}
              isArmed={props.pendingConfirmKey === entry.item.id}
              isHighlighted={props.highlightedBonusId === entry.bonusId}
              isPurchasing={props.isPurchasing}
              onPurchase={props.onPurchase}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
