import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopItemConfig } from '../config/index.js';
import { ShopLifeCard } from './ShopLifeCard.js';
import { ShopLifeAdCard } from './ShopLifeAdCard.js';

export interface ShopLivesSectionProps {
  readonly items: readonly ShopItemConfig[];
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
  readonly pendingConfirmKey: string | null;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
  readonly onAdLifeRewarded?: (rect: DOMRect | null) => void;
}

const HEADER_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 1.25,
  px: 0.25,
} as const;
const STATUS_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 1.1,
  py: 0.3,
  borderRadius: 999,
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
} as const;

function LivesStatusPill({
  lives,
  maxLives,
  countdown,
}: {
  readonly lives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
}): ReactNode {
  const { t } = useTranslation();
  const isFull = lives >= maxLives;
  const label = isFull
    ? t('shop.livesFullStatus')
    : `${lives}/${maxLives} · ${t('shop.livesNextIn', { time: countdown ?? '' })}`;
  return (
    <Box sx={STATUS_PILL_SX}>
      {isFull ? (
        <CheckCircleOutlineIcon sx={{ fontSize: 13, color: 'var(--fas-shop-emerald-text)' }} />
      ) : (
        <ScheduleOutlinedIcon sx={{ fontSize: 13, color: 'secondary.main' }} />
      )}
      <Typography
        variant="caption"
        fontWeight={700}
        color="text.secondary"
        sx={{ fontSize: '0.68rem' }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function LivesSectionHeader({
  lives,
  maxLives,
  countdown,
}: {
  readonly lives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={HEADER_ROW_SX}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <FavoriteIcon sx={{ fontSize: 19, color: 'secondary.main' }} />
        <Typography
          variant="subtitle2"
          fontWeight={800}
          sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
        >
          {t('shop.secLivesTitle')}
        </Typography>
      </Box>
      <LivesStatusPill lives={lives} maxLives={maxLives} countdown={countdown} />
    </Box>
  );
}

export function ShopLivesSection(props: ShopLivesSectionProps): ReactNode {
  return (
    <Box component="section" id="shop-sec-lives" sx={{ scrollMarginTop: 64 }}>
      <LivesSectionHeader
        lives={props.currentLives}
        maxLives={props.maxLives}
        countdown={props.countdown}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        {props.items.map((item) => (
          <ShopLifeCard
            key={item.id}
            item={item}
            walletCoins={props.walletCoins}
            currentLives={props.currentLives}
            isArmed={props.pendingConfirmKey === item.id}
            isPurchasing={props.isPurchasing}
            onPurchase={props.onPurchase}
          />
        ))}
        <ShopLifeAdCard
          currentLives={props.currentLives}
          maxLives={props.maxLives}
          onAdLifeRewarded={props.onAdLifeRewarded}
        />
      </Box>
    </Box>
  );
}
