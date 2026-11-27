import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import BackpackOutlinedIcon from '@mui/icons-material/BackpackOutlined';
import { useTranslation } from 'react-i18next';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import type { BounceTarget } from '../hooks/usePurchaseEffects.js';
import { ShopItemIcon } from './ShopItemIcon.js';
import styles from './ShopStyles.module.scss';

export interface ShopInventoryStripProps {
  readonly bonuses: readonly ShopItemConfig[];
  readonly inventory: BonusInventory;
  readonly bouncedTargets: readonly BounceTarget[];
  readonly onFocusBonus: (bonusId: BonusId) => void;
}

function getBagPillSx(bonusId: BonusId, qty: number) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.25,
    px: 0.55,
    py: 0.35,
    borderRadius: '10px',
    bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
    border: '1px solid',
    borderColor: `var(--mui-palette-bonuses-${bonusId}-border)`,
    opacity: qty === 0 ? 0.65 : 1,
    flexShrink: 0,
    '&:active': { transform: 'scale(0.95)' },
  } as const;
}

function BagHeaderLabel(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.4,
        pr: 0.65,
        borderRight: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
      }}
    >
      <BackpackOutlinedIcon sx={{ fontSize: 15, color: 'primary.main' }} />
      <Typography
        variant="caption"
        fontWeight={800}
        sx={{ fontSize: '0.64rem', textTransform: 'uppercase', color: 'text.secondary' }}
      >
        {t('shop.bagLabel')}
      </Typography>
    </Box>
  );
}

function BagBonusPill({
  item,
  qty,
  isBouncing,
  onFocusBonus,
}: {
  readonly item: ShopItemConfig;
  readonly qty: number;
  readonly isBouncing: boolean;
  readonly onFocusBonus: (bonusId: BonusId) => void;
}): ReactNode {
  const { t } = useTranslation();
  const bonusId = item.bonusId;
  if (!bonusId) return null;

  return (
    <ButtonBase
      onClick={() => onFocusBonus(bonusId)}
      aria-label={`${t(item.titleKey)} (${t('shop.owned', { count: qty })})`}
      data-testid={`shop-bag-${bonusId}`}
      className={isBouncing ? styles.pillBounce : undefined}
      sx={getBagPillSx(bonusId, qty)}
    >
      <ShopItemIcon
        name={item.icon}
        fontSize="small"
        sx={{ fontSize: 14, color: `var(--mui-palette-bonuses-${bonusId}-main)` }}
      />
      <Typography
        variant="caption"
        fontWeight={800}
        sx={{ fontSize: '0.68rem', color: 'text.primary' }}
      >
        ×{qty}
      </Typography>
    </ButtonBase>
  );
}

export function ShopInventoryStrip(props: ShopInventoryStripProps): ReactNode {
  return (
    <Box
      data-testid="shop-inventory-strip"
      sx={{
        mt: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 0.65,
        px: 0.9,
        py: 0.6,
        borderRadius: '14px',
        bgcolor: 'var(--fas-shop-surface-muted)',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <BagHeaderLabel />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 0.45,
          flex: 1,
          overflowX: 'auto',
        }}
      >
        {props.bonuses.map((item) => {
          const bid = item.bonusId;
          if (!bid) return null;
          return (
            <BagBonusPill
              key={item.id}
              item={item}
              qty={props.inventory[bid] ?? 0}
              isBouncing={props.bouncedTargets.includes(bid)}
              onFocusBonus={props.onFocusBonus}
            />
          );
        })}
      </Box>
    </Box>
  );
}
