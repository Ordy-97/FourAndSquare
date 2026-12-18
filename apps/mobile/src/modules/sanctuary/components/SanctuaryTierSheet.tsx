import { useEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_BUILD_TIMINGS } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary, PendingBuild } from '../model/schema.js';
import {
  SHEET_CARD_SX,
  SHEET_CONTAINER_SX,
  SheetConfettiSparks,
} from './SanctuaryTierSheetChrome.js';
import { ContinueCountdownButton, RewardCardRow } from './SanctuaryTierSheetParts.js';

export interface SanctuaryTierSheetProps {
  readonly build: PendingBuild;
  readonly sanctuary: ChapterSanctuary;
  readonly colorKey: string;
  readonly onContinue: () => void;
  readonly onViewSanctuary: () => void;
}

function formatTierCopy(
  build: PendingBuild,
  sanctuary: ChapterSanctuary,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const tier = sanctuary.tiers[Math.max(0, build.toTier - 1)];
  const nextTier = build.toTier < 4 ? sanctuary.tiers[build.toTier] : null;
  const nextHint = nextTier
    ? t('sanctuary.unlockedHint', { tierName: t(nextTier.nameKey), cost: nextTier.cost })
    : t('sanctuary.completedHint');
  const title =
    build.toTier >= 4
      ? t('sanctuary.tierCompletedTitle', { name: t(sanctuary.nameKey) })
      : t('sanctuary.tierBuiltTitle', { tierName: tier ? t(tier.nameKey) : '' });
  return { nextHint, title };
}

function TierSheetHeader(p: {
  readonly colorKey: string;
  readonly eyebrow: string;
  readonly title: string;
}): ReactNode {
  return (
    <>
      <Typography
        variant="overline"
        sx={{
          color: `var(--mui-palette-chapters-${p.colorKey}-accent)`,
          fontWeight: 800,
          fontSize: '11px',
        }}
      >
        {p.eyebrow}
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.2, mt: 0.25 }}>
        {p.title}
      </Typography>
    </>
  );
}

export function SanctuaryTierSheet(props: SanctuaryTierSheetProps): ReactNode {
  const { t } = useTranslation();
  const { build, sanctuary, colorKey, onContinue, onViewSanctuary } = props;
  useEffect(() => {
    const timer = setTimeout(onContinue, SANCTUARY_BUILD_TIMINGS.sheetAutoCloseMs);
    return () => clearTimeout(timer);
  }, [onContinue]);
  const { nextHint, title } = formatTierCopy(build, sanctuary, t);
  const eyebrow = t('sanctuary.tierSheetEyebrow', {
    tier: build.toTier,
    name: t(sanctuary.nameKey),
  });
  return (
    <Box data-testid="sanctuary-tier-sheet" sx={SHEET_CONTAINER_SX}>
      <Box sx={SHEET_CARD_SX}>
        <SheetConfettiSparks />
        <TierSheetHeader colorKey={colorKey} eyebrow={eyebrow} title={title} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, my: 2 }}>
          {build.rewardIds.map((id) => (
            <RewardCardRow key={id} id={id} nextHint={nextHint} />
          ))}
        </Box>
        <ContinueCountdownButton onContinue={onContinue} />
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
