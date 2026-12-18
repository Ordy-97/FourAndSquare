import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { getSanctuaryChapterContext, useSanctuaryStore } from '../../../sanctuary/index.js';
import {
  resolveChapterVictorySummary,
  resolveVictoryCardCopy,
  type VictorySanctuarySummary,
} from './victorySanctuaryCopy.js';

export type { VictorySanctuarySummary };

const CARD_BASE_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.25,
  px: 1.25,
  py: 0.7,
  mb: 1,
  borderRadius: '12px',
  border: '1px solid',
} as const;

export function useVictorySanctuarySummary(
  chapterId?: string,
  stonesGained?: number,
): VictorySanctuarySummary | undefined {
  const pendingBuilds = useSanctuaryStore((s) => s.pendingBuilds);
  const progress = useSanctuaryStore((s) => s.progress);
  const enabled = Boolean(
    isFeatureEnabled('sanctuaries') && chapterId && stonesGained && stonesGained > 0,
  );
  const chMeta = enabled
    ? getSanctuaryChapterContext().chapters.find((c) => c.id === chapterId)
    : undefined;
  if (!chMeta || !stonesGained) return undefined;
  return resolveChapterVictorySummary({
    chMeta,
    chapters: getSanctuaryChapterContext().chapters,
    progress,
    pending: pendingBuilds.find((b) => b.chapterId === chMeta.id),
    stonesGained,
  });
}

const BAR_STACK_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: 0.35,
  flexShrink: 0,
} as const;

function StoneBarItem({ filled }: { readonly filled: boolean }): ReactNode {
  return (
    <Box
      sx={{
        width: 6,
        height: 13,
        borderRadius: '3px',
        bgcolor: filled ? 'festive.mango.main' : 'action.disabledBackground',
        border: '1px solid',
        borderColor: filled ? 'festive.mango.main' : 'divider',
      }}
    />
  );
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
    <Box sx={BAR_STACK_SX}>
      <Box
        data-testid="victory-sanctuary-bars"
        sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}
      >
        {Array.from({ length: safeTotal }, (_, i) => (
          <StoneBarItem key={i} filled={i < current} />
        ))}
      </Box>
      <Typography
        variant="caption"
        sx={{ fontSize: '10.5px', fontWeight: 700, color: 'text.secondary', lineHeight: 1 }}
      >
        {current}/{total}
      </Typography>
    </Box>
  );
}

export function VictorySanctuaryCard({
  summary,
}: {
  readonly summary?: VictorySanctuarySummary;
}): ReactNode {
  const { t } = useTranslation();
  if (!summary) return null;
  const copy = resolveVictoryCardCopy(summary, t);

  return (
    <Box
      data-testid="victory-sanctuary-card"
      sx={{ ...CARD_BASE_SX, bgcolor: copy.bgcolor, borderColor: copy.borderColor }}
    >
      <Box sx={{ minWidth: 0, textAlign: 'left' }}>
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 800, fontSize: '12.5px', lineHeight: 1.25 }}
        >
          {copy.title}
        </Typography>
        {summary.kind !== 'progress' ? (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', lineHeight: 1.25, mt: 0.15 }}
          >
            {copy.sub}
          </Typography>
        ) : null}
      </Box>
      {summary.kind === 'completed' ? (
        <Tooltip title={t('sanctuary.victoryReserveTooltip')} arrow>
          <CheckCircleOutlineIcon color="success" data-testid="victory-sanctuary-done-icon" />
        </Tooltip>
      ) : (
        <SanctuaryStoneBars current={summary.currentStones} total={summary.tierCost} />
      )}
    </Box>
  );
}
