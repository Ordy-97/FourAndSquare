import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import { SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import { getCosmeticArtUrl } from '../data/sanctuaryAssets.js';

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
