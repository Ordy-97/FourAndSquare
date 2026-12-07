import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import { useTranslation } from 'react-i18next';
import { MascotAvatar } from '../../../shared/ui/index.js';
import type { ShopIntroStage } from '../../../shared/tutorial/index.js';

export interface ShopMascotGiftBannerProps {
  readonly stage: ShopIntroStage;
  readonly onClaimFreeGift: () => void;
  readonly onGoToEquip: () => void;
}

const BANNER_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  p: 1.5,
  mb: 2,
  borderRadius: '16px',
  border: '1.5px solid',
  borderColor: 'primary.main',
  bgcolor: 'background.paper',
} as const;

const BTN_SX = {
  fontWeight: 800,
  textTransform: 'none',
  borderRadius: '10px',
  minHeight: 38,
} as const;

function GiftBannerAction(p: {
  readonly isClaim: boolean;
  readonly onClaimFreeGift: () => void;
  readonly onGoToEquip: () => void;
}): ReactNode {
  const { t } = useTranslation();
  if (p.isClaim) {
    return (
      <Button
        size="small"
        variant="contained"
        startIcon={<CardGiftcardIcon />}
        data-testid="shop-claim-free-bonus-btn"
        onClick={p.onClaimFreeGift}
        sx={BTN_SX}
      >
        {t('shop.giftGuide.claimBtn')}
      </Button>
    );
  }
  return (
    <Button
      size="small"
      variant="contained"
      color="secondary"
      endIcon={<ArrowForwardIcon />}
      data-testid="shop-go-equip-btn"
      onClick={p.onGoToEquip}
      sx={BTN_SX}
    >
      {t('shop.giftGuide.equipBtn')}
    </Button>
  );
}

export function ShopMascotGiftBanner({
  stage,
  onClaimFreeGift,
  onGoToEquip,
}: ShopMascotGiftBannerProps): ReactNode {
  const { t } = useTranslation();
  if (stage !== 'claim_free' && stage !== 'equip_next') return null;
  const isClaim = stage === 'claim_free';
  return (
    <Box data-testid="shop-gift-guide" sx={BANNER_SX}>
      <MascotAvatar expression="happy" size={48} testId="shop-gift-mascot" />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.75 }}>
          {t(isClaim ? 'shop.giftGuide.claimTitle' : 'shop.giftGuide.equipTitle')}
        </Typography>
        <GiftBannerAction
          isClaim={isClaim}
          onClaimFreeGift={onClaimFreeGift}
          onGoToEquip={onGoToEquip}
        />
      </Box>
    </Box>
  );
}
