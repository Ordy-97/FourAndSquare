import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import { useTranslation } from 'react-i18next';
import type { ShopItemConfig } from '../config/index.js';
import { isBestValueLife, isPurchaseDisabled } from '../services/index.js';
import { ShopBuyButton } from './ShopBuyButton.js';
import styles from './ShopStyles.module.scss';

export interface ShopLivesSectionProps {
  readonly items: readonly ShopItemConfig[];
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly maxLives: number;
  readonly countdown: string | null;
  readonly pendingConfirmKey: string | null;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}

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
  const isFull = lives >= maxLives;
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        mb: 1.25,
        px: 0.25,
      }}
    >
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
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1.1,
          py: 0.3,
          borderRadius: 999,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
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
          {isFull
            ? t('shop.livesFullStatus')
            : `${lives}/${maxLives} · ${t('shop.livesNextIn', { time: countdown ?? '' })}`}
        </Typography>
      </Box>
    </Box>
  );
}

function LifeCardMedallion({ isFullType }: { readonly isFullType: boolean }): ReactNode {
  return (
    <Box
      className={styles.bonusMedallion}
      sx={{
        height: 60,
        width: '100%',
        mb: 1,
        bgcolor: 'var(--fas-shop-coral-soft)',
        border: '1px solid',
        borderColor: 'var(--fas-shop-coral-border)',
      }}
    >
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

function ShopLifeCard({
  item,
  walletCoins,
  currentLives,
  isArmed,
  isPurchasing,
  onPurchase,
}: {
  readonly item: ShopItemConfig;
  readonly walletCoins: number;
  readonly currentLives: number;
  readonly isArmed: boolean;
  readonly isPurchasing: boolean;
  readonly onPurchase: (item: ShopItemConfig, rect: DOMRect | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  const isFull = currentLives >= 5;
  const disabled = isPurchaseDisabled(item, walletCoins, currentLives) || isPurchasing;

  return (
    <Box
      component="article"
      data-testid={`shop-card-${item.id}`}
      className={styles.fasCard}
      sx={{
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
      }}
    >
      {isBestValueLife(item, currentLives) && (
        <Box component="span" sx={BEST_VALUE_SX}>
          {t('shop.bestValue')}
        </Box>
      )}
      <Box>
        <LifeCardMedallion isFullType={item.type === 'full_lives'} />
        <Typography variant="subtitle2" fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
          {t(item.titleKey)}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3, mt: 0.35, minHeight: 28 }}
        >
          {t(item.descriptionKey)}
        </Typography>
      </Box>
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

export function ShopLivesSection(props: ShopLivesSectionProps): ReactNode {
  return (
    <Box component="section" id="shop-sec-lives" sx={{ scrollMarginTop: 16 }}>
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
      </Box>
    </Box>
  );
}
