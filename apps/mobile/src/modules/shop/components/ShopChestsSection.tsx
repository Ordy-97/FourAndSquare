import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { useTranslation } from 'react-i18next';
import { ChestArt } from '../../rewards/index.js';
import type { ShopChestOffer } from '../config/index.js';

export interface ShopChestsSectionProps {
  readonly offers: readonly ShopChestOffer[];
  readonly slotsAvailable: boolean;
  readonly isPurchasing: boolean;
  readonly onBuyChest: (offer: ShopChestOffer) => void;
}

const CARD_SX = {
  p: 1.5,
  borderRadius: '18px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: 'var(--fas-rewards-card-shadow)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.6,
  textAlign: 'center',
} as const;

const BUY_BTN_SX = {
  minHeight: 40,
  borderRadius: '999px',
  fontWeight: 800,
  mt: 0.5,
} as const;

export function ShopChestsSection(props: ShopChestsSectionProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      id="shop-sec-chests"
      data-testid="shop-chests-section"
      sx={{ mb: 2.5, scrollMarginTop: 64 }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
        {t('shop.chests.title')}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
        {props.offers.map((offer) => (
          <Box key={offer.kind} sx={CARD_SX} data-testid={`shop-chest-card-${offer.kind}`}>
            <ChestArt kind={offer.kind} size={56} />
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {t(`rewards.chests.shortNames.${offer.kind}`)}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.2 }}>
              {t(offer.subtitleKey)}
            </Typography>
            <Button
              fullWidth
              variant="contained"
              disabled={!props.slotsAvailable || props.isPurchasing}
              data-testid={`shop-buy-chest-${offer.kind}`}
              onClick={() => props.onBuyChest(offer)}
              startIcon={
                props.slotsAvailable ? (
                  <MonetizationOnIcon sx={{ color: 'var(--fas-rewards-gold-border)' }} />
                ) : undefined
              }
              sx={BUY_BTN_SX}
            >
              {props.slotsAvailable ? offer.cost : t('shop.chests.slotsFull')}
            </Button>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
