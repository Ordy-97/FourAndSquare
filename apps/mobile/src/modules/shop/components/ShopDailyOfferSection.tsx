import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import {
  computeOfferOriginalCost,
  type DailyOfferDefinition,
  type DailyOfferItemPart,
} from '../config/index.js';
import { ShopItemIcon } from './ShopItemIcon.js';

export interface ShopDailyOfferSectionProps {
  readonly offer: DailyOfferDefinition;
  readonly remainingLabel: string;
  readonly purchasedToday: boolean;
  readonly walletCoins: number;
  readonly isPurchasing: boolean;
  readonly onBuyOffer: (offer: DailyOfferDefinition) => void;
}

const CARD_SX = {
  p: 2,
  mb: 2,
  borderRadius: '20px',
  bgcolor: 'var(--fas-rewards-primary-bg)',
  color: 'var(--fas-rewards-white)',
  boxShadow: '0 4px 0 var(--fas-rewards-primary-dark)',
} as const;

const BADGE_SX = {
  px: 1,
  py: 0.25,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-coral)',
  color: 'var(--fas-rewards-white)',
  fontSize: '0.68rem',
  fontWeight: 800,
  letterSpacing: 0.4,
} as const;

const BUY_BTN_SX = {
  minHeight: 44,
  px: 2.5,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-gold-btn)',
  color: 'var(--fas-rewards-gold-btn-text)',
  boxShadow: 'var(--fas-rewards-gold-btn-shadow)',
  flex: 1,
} as const;

const ICON_NAME_MAP: Record<DailyOfferItemPart['bonusId'], string> = {
  hint: 'Search',
  undo: 'Undo',
  hourglass: 'Hourglass',
  lock: 'Lock',
  replay: 'Replay',
};

function OfferItemsRow({ items }: { readonly items: readonly DailyOfferItemPart[] }): ReactNode {
  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {items.map((part) => (
        <Box
          key={part.bonusId}
          sx={{
            width: 48,
            height: 52,
            borderRadius: '12px',
            bgcolor: 'var(--fas-chest-open-ray)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ShopItemIcon
            name={ICON_NAME_MAP[part.bonusId]}
            sx={{ fontSize: 20, color: 'var(--fas-rewards-white)' }}
          />
          <Typography variant="caption" sx={{ fontWeight: 800, lineHeight: 1 }}>
            ×{part.count}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export function ShopDailyOfferSection(props: ShopDailyOfferSectionProps): ReactNode {
  const { t } = useTranslation();
  const originalCost = computeOfferOriginalCost(props.offer);
  const summary = props.offer.items
    .map((part) => `${part.count} ${t(`shop.items.${part.bonusId}.title`)}`)
    .join(' · ');
  const btnLabel = props.purchasedToday ? t('shop.dailyOffer.claimed') : props.offer.offerCost;
  const btnIcon = props.purchasedToday ? <CheckIcon /> : <MonetizationOnIcon />;
  return (
    <Box
      component="section"
      id="shop-sec-offers"
      data-testid="shop-daily-offer-section"
      sx={{ scrollMarginTop: 64 }}
    >
      <Box sx={CARD_SX}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
          <Box component="span" sx={BADGE_SX}>
            {t('shop.dailyOffer.badge')}
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 600 }}>
            {t('shop.dailyOffer.remaining', { time: props.remainingLabel })}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <OfferItemsRow items={props.offer.items} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
              {t(props.offer.titleKey)}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              {summary}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography
            variant="body2"
            sx={{ textDecoration: 'line-through', opacity: 0.75, fontWeight: 700 }}
          >
            {originalCost}
          </Typography>
          <Button
            variant="contained"
            disabled={props.purchasedToday || props.isPurchasing}
            data-testid="shop-buy-daily-offer"
            onClick={() => props.onBuyOffer(props.offer)}
            startIcon={btnIcon}
            sx={BUY_BTN_SX}
          >
            {btnLabel}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
