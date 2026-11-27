import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../../shared/ui/index.js';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import type { BounceTarget } from '../hooks/usePurchaseEffects.js';
import { CoinsBalancePill, LivesBalancePill } from './ShopBalancePills.js';
import { ShopInventoryStrip } from './ShopInventoryStrip.js';

export interface ShopHeaderProps {
  readonly coins: number;
  readonly lives: number;
  readonly countdown: string | null;
  readonly bonuses: readonly ShopItemConfig[];
  readonly inventory: BonusInventory;
  readonly bouncedTargets: readonly BounceTarget[];
  readonly onBack: () => void;
  readonly onFocusBonus: (bonusId: BonusId) => void;
  readonly onScrollToLives: () => void;
}

const HEADER_WRAP_SX = {
  position: 'relative',
  bgcolor: 'background.paper',
  borderBottom: '1px solid',
  borderColor: 'divider',
  px: 1.5,
  py: 1,
} as const;

const TOP_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
} as const;

function ShopBrandTitle({ onBack }: { readonly onBack: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <IconButton
        edge="start"
        onClick={onBack}
        aria-label={t('shop.backButton')}
        data-testid="shop-back-button"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ArrowBackIcon />
      </IconButton>
      <Logo size={30} />
      <Box sx={{ minWidth: 0, lineHeight: 1.1 }}>
        <Typography variant="subtitle1" fontWeight={800} noWrap sx={{ lineHeight: 1.15 }}>
          {t('shop.title')}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
          {t('shop.subtitleHeader')}
        </Typography>
      </Box>
    </Box>
  );
}

export function ShopHeader(props: ShopHeaderProps): ReactNode {
  return (
    <Box sx={HEADER_WRAP_SX}>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Box sx={TOP_ROW_SX}>
          <ShopBrandTitle onBack={props.onBack} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
            <LivesBalancePill
              lives={props.lives}
              countdown={props.countdown}
              isBouncing={props.bouncedTargets.includes('lives')}
              onClick={props.onScrollToLives}
            />
            <CoinsBalancePill
              coins={props.coins}
              isBouncing={props.bouncedTargets.includes('coins')}
            />
          </Box>
        </Box>
        <ShopInventoryStrip
          bonuses={props.bonuses}
          inventory={props.inventory}
          bouncedTargets={props.bouncedTargets}
          onFocusBonus={props.onFocusBonus}
        />
      </Box>
    </Box>
  );
}
