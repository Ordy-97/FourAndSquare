import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import { SANCTUARY_BUILD_EASING, SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import { getCosmeticArtUrl } from '../data/sanctuaryAssets.js';

export const SHEET_CONTAINER_SX = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 1400,
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'auto',
} as const;

export const SHEET_CARD_SX = {
  position: 'relative',
  width: '100%',
  maxWidth: 440,
  bgcolor: 'background.paper',
  borderTopLeftRadius: '24px',
  borderTopRightRadius: '24px',
  px: 2.5,
  pt: 2.5,
  pb: 'calc(var(--safe-area-bottom, 0px) + 20px)',
  boxShadow: 12,
  animation: `sheetRise 450ms ${SANCTUARY_BUILD_EASING.sheet} both`,
  '@keyframes sheetRise': {
    '0%': { opacity: 0, transform: 'translateY(32px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const SHEET_CONFETTI = [
  { left: '10%', top: -5, color: 'festive.mango.main', round: false },
  { left: '24%', top: -4, color: 'festive.lagoon.main', round: true },
  { left: '39%', top: -6, color: 'festive.raspberry.main', round: false },
  { left: '62%', top: -5, color: 'festive.lilac.main', round: true },
  { left: '78%', top: -4, color: 'festive.lagoon.main', round: false },
  { left: '90%', top: -5, color: 'festive.mango.main', round: true },
] as const;

export function SheetConfettiSparks(): ReactNode {
  return (
    <>
      {SHEET_CONFETTI.map((dot, idx) => (
        <Box
          key={idx}
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: dot.left,
            top: dot.top,
            width: 8,
            height: 8,
            bgcolor: dot.color,
            borderRadius: dot.round ? '50%' : '2px',
            transform: dot.round ? 'none' : 'rotate(35deg)',
            pointerEvents: 'none',
          }}
        />
      ))}
    </>
  );
}

export function RewardCardRow({
  id,
  nextHint,
}: {
  readonly id: string;
  readonly nextHint: string;
}): ReactNode {
  const { t } = useTranslation();
  const item = findCatalogItem(id);
  const title = item ? t(`cosmetics.typeLabels.${item.type}`, { name: t(item.nameKey) }) : id;
  const thumbUrl = item ? getCosmeticArtUrl(item.asset) : '';
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        borderRadius: '14px',
        bgcolor: 'action.hover',
      }}
    >
      {thumbUrl ? (
        <Box component="img" src={thumbUrl} alt="" sx={{ width: 42, height: 42, flexShrink: 0 }} />
      ) : null}
      <Box sx={{ minWidth: 0, textAlign: 'left' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.25 }}>
          {title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3 }}
        >
          {nextHint}
        </Typography>
      </Box>
    </Box>
  );
}

function CountdownBarFill(): ReactNode {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        bgcolor: 'common.white',
        opacity: 0.18,
        transformOrigin: 'left center',
        animation: `countdownSweep ${SANCTUARY_BUILD_TIMINGS.sheetAutoCloseMs}ms linear forwards`,
        '@keyframes countdownSweep': {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none', transform: 'scaleX(1)' },
      }}
    />
  );
}

export function ContinueCountdownButton({
  onContinue,
}: {
  readonly onContinue: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      fullWidth
      variant="contained"
      data-testid="build-continue-button"
      onClick={onContinue}
      sx={{
        minHeight: 48,
        borderRadius: '999px',
        fontWeight: 800,
        position: 'relative',
        overflow: 'hidden',
        mb: 1,
      }}
    >
      <CountdownBarFill />
      <Box component="span" sx={{ position: 'relative', zIndex: 1 }}>
        {t('sanctuary.continueBtn')}
      </Box>
    </Button>
  );
}
