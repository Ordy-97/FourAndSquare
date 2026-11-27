import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../../shared/ui/index.js';
import type { BonusInventory } from '../../economy/index.js';
import type { ShopItemConfig } from '../config/index.js';
import type { BounceTarget } from '../hooks/usePurchaseEffects.js';
import { formatCoinsDisplay } from '../services/index.js';
import { ShopInventoryStrip } from './ShopInventoryStrip.js';
import styles from './ShopStyles.module.scss';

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

const LIVES_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.6,
  px: 1.1,
  py: 0.5,
  borderRadius: 999,
  bgcolor: 'background.default',
  border: '1px solid',
  borderColor: 'divider',
  minHeight: 34,
} as const;

const COINS_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 1.15,
  py: 0.65,
  borderRadius: 999,
  bgcolor: 'background.default',
  border: '2px solid',
  borderColor: 'warning.main',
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

function LivesBalancePill({
  lives,
  countdown,
  isBouncing,
  onClick,
}: {
  readonly lives: number;
  readonly countdown: string | null;
  readonly isBouncing: boolean;
  readonly onClick: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <ButtonBase
      onClick={onClick}
      className={isBouncing ? styles.pillBounce : undefined}
      sx={LIVES_PILL_SX}
    >
      <FavoriteIcon sx={{ color: 'secondary.main', fontSize: 17 }} />
      <Box sx={{ textAlign: 'left', lineHeight: 1.05 }}>
        <Typography
          variant="caption"
          fontWeight={800}
          data-testid="shop-lives-balance"
          sx={{ display: 'block', fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums' }}
        >
          {lives}/5
        </Typography>
        <Typography
          variant="caption"
          sx={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, color: 'text.secondary' }}
        >
          {countdown ?? t('shop.fullBtn')}
        </Typography>
      </Box>
    </ButtonBase>
  );
}

function CoinsBalancePill({
  coins,
  isBouncing,
}: {
  readonly coins: number;
  readonly isBouncing: boolean;
}): ReactNode {
  return (
    <Box className={isBouncing ? styles.pillBounce : undefined} sx={COINS_PILL_SX}>
      <MonetizationOnIcon sx={{ color: 'warning.main', fontSize: 18 }} />
      <Typography
        variant="caption"
        fontWeight={800}
        data-testid="shop-coins-balance"
        sx={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}
      >
        {formatCoinsDisplay(coins)}
      </Typography>
    </Box>
  );
}

export function ShopHeader(props: ShopHeaderProps): ReactNode {
  return (
    <Box
      sx={{
        position: 'relative',
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        px: 1.5,
        py: 1,
      }}
    >
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Box
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
        >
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
