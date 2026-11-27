import type { ReactNode } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { ShopItemIcon } from './ShopItemIcon.js';
import styles from './ShopStyles.module.scss';

const OWNED_PILL_SX = {
  px: 0.85,
  py: 0.25,
  borderRadius: 999,
  fontSize: '0.65rem',
  fontWeight: 800,
  bgcolor: 'var(--fas-shop-surface-muted)',
  border: '1px solid',
  borderColor: 'divider',
} as const;

const SAVINGS_BADGE_SX = {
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
} as const;

function getTagSx(bonusId: BonusId) {
  return {
    fontSize: '0.6rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    px: 0.75,
    py: 0.25,
    borderRadius: '6px',
    bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
    color: `var(--mui-palette-bonuses-${bonusId}-main)`,
    whiteSpace: 'nowrap',
  } as const;
}

export function BonusCardTopRow({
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
      <Box component="span" sx={getTagSx(bonusId)}>
        {t(`shop.tags.${bonusId}`)}
      </Box>
      <Box component="span" data-testid={`shop-owned-${itemId}`} sx={OWNED_PILL_SX}>
        ×{ownedCount}
      </Box>
    </Box>
  );
}

export function BonusCardMedallion({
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
  const boxSx = {
    height: 64,
    width: '100%',
    bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
    border: '1px solid',
    borderColor: `var(--mui-palette-bonuses-${bonusId}-border)`,
  } as const;

  return (
    <Box sx={{ position: 'relative', mb: 1.25 }}>
      <Box className={styles.bonusMedallion} sx={boxSx}>
        <ShopItemIcon
          name={icon}
          fontSize="large"
          sx={{ fontSize: 34, color: `var(--mui-palette-bonuses-${bonusId}-main)` }}
        />
      </Box>
      {isPack && (
        <Box component="span" sx={SAVINGS_BADGE_SX}>
          ×3 · {t('shop.saveLabel', { amount: savedAmount })}
        </Box>
      )}
    </Box>
  );
}
