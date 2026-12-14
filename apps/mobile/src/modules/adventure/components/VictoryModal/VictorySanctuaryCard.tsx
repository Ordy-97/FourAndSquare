import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import {
  getSanctuaryChapterContext,
  useSanctuaryStore,
  type PendingBuild,
  type SanctuaryChapterMeta,
} from '../../../sanctuary/index.js';

export interface VictorySanctuarySummary {
  readonly colorKey: string;
  readonly monumentNameKey: string;
  readonly tierNameKey: string;
  readonly isTierReady: boolean;
  readonly currentStones: number;
  readonly tierCost: number;
}

function buildPendingSummary(
  chMeta: SanctuaryChapterMeta,
  pending: PendingBuild,
): VictorySanctuarySummary | undefined {
  const tier = chMeta.sanctuary.tiers[Math.max(0, pending.toTier - 1)];
  if (!tier) return undefined;
  return {
    colorKey: chMeta.id,
    monumentNameKey: chMeta.sanctuary.nameKey,
    tierNameKey: tier.nameKey,
    isTierReady: true,
    currentStones: tier.cost,
    tierCost: tier.cost,
  };
}

function buildProgressSummary(
  chMeta: SanctuaryChapterMeta,
  chProg: { readonly builtTiers: number; readonly stones: number } | undefined,
  stonesGained: number,
): VictorySanctuarySummary | undefined {
  const built = chProg?.builtTiers ?? 0;
  const nextTier = built < 4 ? chMeta.sanctuary.tiers[built] : undefined;
  if (!nextTier) return undefined;
  return {
    colorKey: chMeta.id,
    monumentNameKey: chMeta.sanctuary.nameKey,
    tierNameKey: nextTier.nameKey,
    isTierReady: false,
    currentStones: Math.min(nextTier.cost, chProg?.stones ?? stonesGained),
    tierCost: nextTier.cost,
  };
}

export function useVictorySanctuarySummary(
  chapterId?: string,
  stonesGained?: number,
): VictorySanctuarySummary | undefined {
  const pendingBuilds = useSanctuaryStore((s) => s.pendingBuilds);
  const progress = useSanctuaryStore((s) => s.progress);
  if (!isFeatureEnabled('sanctuaries') || !chapterId || !stonesGained || stonesGained <= 0) {
    return undefined;
  }
  const chMeta = getSanctuaryChapterContext().chapters.find((c) => c.id === chapterId);
  if (!chMeta) return undefined;
  const pending = pendingBuilds.find((b) => b.chapterId === chapterId);
  return pending
    ? buildPendingSummary(chMeta, pending)
    : buildProgressSummary(chMeta, progress[chapterId], stonesGained);
}

function SanctuaryStoneBars({
  current,
  total,
}: {
  readonly current: number;
  readonly total: number;
}): ReactNode {
  const safeTotal = Math.max(1, Math.min(8, total));
  return (
    <Box
      data-testid="victory-sanctuary-bars"
      sx={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
    >
      {Array.from({ length: safeTotal }, (_, i) => (
        <Box
          key={i}
          sx={{
            width: 7,
            height: 18,
            borderRadius: '3px',
            bgcolor: i < current ? 'festive.mango.main' : 'action.disabledBackground',
            border: '1px solid',
            borderColor: i < current ? 'festive.mango.main' : 'divider',
          }}
        />
      ))}
    </Box>
  );
}

function resolveCardCopy(
  summary: VictorySanctuarySummary,
  t: (key: string, opts?: Record<string, unknown>) => string,
) {
  return {
    title: summary.isTierReady
      ? t('sanctuary.victoryTierReadyTitle', { tierName: t(summary.tierNameKey) })
      : t('sanctuary.victoryProgressTitle', {
          name: t(summary.monumentNameKey),
          tierName: t(summary.tierNameKey),
        }),
    sub: summary.isTierReady
      ? t('sanctuary.victoryTierReadySub')
      : t('sanctuary.victoryProgressSub', {
          current: summary.currentStones,
          cost: summary.tierCost,
        }),
    bgcolor: summary.isTierReady
      ? `var(--mui-palette-chapters-${summary.colorKey}-bg)`
      : 'festive.mango.light',
    borderColor: summary.isTierReady
      ? `var(--mui-palette-chapters-${summary.colorKey}-border)`
      : 'festive.mango.main',
  };
}

export function VictorySanctuaryCard({
  summary,
}: {
  readonly summary?: VictorySanctuarySummary;
}): ReactNode {
  const { t } = useTranslation();
  if (!summary) return null;
  const copy = resolveCardCopy(summary, t);

  return (
    <Box
      data-testid="victory-sanctuary-card"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        px: 1.5,
        py: 1.1,
        mb: 1.75,
        borderRadius: '14px',
        bgcolor: copy.bgcolor,
        border: '1px solid',
        borderColor: copy.borderColor,
      }}
    >
      <Box sx={{ minWidth: 0, textAlign: 'left' }}>
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 800, fontSize: '13px', lineHeight: 1.25 }}
        >
          {copy.title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3, mt: 0.2 }}
        >
          {copy.sub}
        </Typography>
      </Box>
      <SanctuaryStoneBars current={summary.currentStones} total={summary.tierCost} />
    </Box>
  );
}
