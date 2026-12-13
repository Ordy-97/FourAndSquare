import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import { SANCTUARY_BUILD_EASING, SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import { getCosmeticArtUrl } from '../data/sanctuaryAssets.js';
import type { ChapterSanctuary, PendingBuild } from '../model/schema.js';

export interface SanctuaryTierSheetProps {
  readonly build: PendingBuild;
  readonly sanctuary: ChapterSanctuary;
  readonly colorKey: string;
  readonly onContinue: () => void;
  readonly onViewSanctuary: () => void;
}

const SHEET_CONTAINER_SX = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 1400,
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'auto',
} as const;
const SHEET_CARD_SX = {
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

function RewardCardRow({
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

function ContinueCountdownButton({
  fillProgress,
  onContinue,
}: {
  readonly fillProgress: number;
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
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          bgcolor: 'common.black',
          opacity: 0.16,
          transformOrigin: 'left center',
          transform: `scaleX(${fillProgress / 100})`,
          transition: `transform ${SANCTUARY_BUILD_TIMINGS.sheetAutoCloseMs}ms linear`,
        }}
      />
      <Box component="span" sx={{ position: 'relative', zIndex: 1 }}>
        {t('sanctuary.continueBtn')}
      </Box>
    </Button>
  );
}

function formatTierCopy(
  build: PendingBuild,
  sanctuary: ChapterSanctuary,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const tier = sanctuary.tiers[Math.max(0, build.toTier - 1)];
  const nextTier = build.toTier < 4 ? sanctuary.tiers[build.toTier] : null;
  return {
    nextHint: nextTier
      ? t('sanctuary.unlockedHint', { tierName: t(nextTier.nameKey), cost: nextTier.cost })
      : t('sanctuary.completedHint'),
    title:
      build.toTier >= 4
        ? t('sanctuary.tierCompletedTitle', { name: t(sanctuary.nameKey) })
        : t('sanctuary.tierBuiltTitle', { tierName: tier ? t(tier.nameKey) : '' }),
  };
}

export function SanctuaryTierSheet(props: SanctuaryTierSheetProps): ReactNode {
  const { t } = useTranslation();
  const { build, sanctuary, colorKey, onContinue, onViewSanctuary } = props;
  const [fillProgress, setFillProgress] = useState(0);
  useEffect(() => {
    const start = requestAnimationFrame(() => setFillProgress(100));
    const timer = setTimeout(onContinue, SANCTUARY_BUILD_TIMINGS.sheetAutoCloseMs);
    return () => {
      cancelAnimationFrame(start);
      clearTimeout(timer);
    };
  }, [onContinue]);
  const { nextHint, title } = formatTierCopy(build, sanctuary, t);
  return (
    <Box data-testid="sanctuary-tier-sheet" sx={SHEET_CONTAINER_SX}>
      <Box sx={SHEET_CARD_SX}>
        <Typography
          variant="overline"
          sx={{
            color: `var(--mui-palette-chapters-${colorKey}-accent)`,
            fontWeight: 800,
            fontSize: '11px',
          }}
        >
          {t('sanctuary.tierSheetEyebrow', { tier: build.toTier, name: t(sanctuary.nameKey) })}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.2, mt: 0.25 }}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, my: 2 }}>
          {build.rewardIds.map((id) => (
            <RewardCardRow key={id} id={id} nextHint={nextHint} />
          ))}
        </Box>
        <ContinueCountdownButton fillProgress={fillProgress} onContinue={onContinue} />
        <Button
          fullWidth
          variant="text"
          data-testid="build-view-sanctuary"
          onClick={onViewSanctuary}
          sx={{ minHeight: 44, fontWeight: 700 }}
        >
          {t('sanctuary.viewSanctuary')}
        </Button>
      </Box>
    </Box>
  );
}
