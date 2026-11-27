import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { ShopItemIcon } from './ShopItemIcon.js';
import styles from './ShopStyles.module.scss';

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

const ELITE_TAG_SX = {
  fontSize: '0.6rem',
  fontWeight: 800,
  textTransform: 'uppercase',
  px: 0.7,
  py: 0.2,
  borderRadius: '6px',
  bgcolor: 'var(--fas-shop-gold-badge-bg)',
  color: 'var(--fas-shop-gold-badge-text)',
} as const;

const SAVE_TAG_SX = {
  fontSize: '0.6rem',
  fontWeight: 800,
  px: 0.7,
  py: 0.2,
  borderRadius: '6px',
  bgcolor: 'var(--fas-shop-emerald-soft)',
  color: 'var(--fas-shop-emerald-text)',
} as const;

function getTagSx(bonusId: string) {
  return {
    fontSize: '0.6rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    px: 0.7,
    py: 0.2,
    borderRadius: '6px',
    bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
    color: `var(--mui-palette-bonuses-${bonusId}-main)`,
  } as const;
}

export function FeaturedMedallion({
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
  const medallionSx = {
    width: 60,
    height: 60,
    bgcolor: `var(--mui-palette-bonuses-${bonusId}-soft)`,
    border: '2px solid',
    borderColor: `var(--mui-palette-bonuses-${bonusId}-border)`,
  } as const;
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      <Box className={styles.bonusMedallion} sx={medallionSx}>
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

export function FeaturedTags({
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
      <Box component="span" sx={getTagSx(bonusId)}>
        {t(`shop.tags.${bonusId}`)}
      </Box>
      <Box component="span" sx={ELITE_TAG_SX}>
        {t('shop.eliteTag')}
      </Box>
      {isPack && (
        <Box component="span" sx={SAVE_TAG_SX}>
          {t('shop.saveLabel', { amount: savedAmount })}
        </Box>
      )}
    </Box>
  );
}
