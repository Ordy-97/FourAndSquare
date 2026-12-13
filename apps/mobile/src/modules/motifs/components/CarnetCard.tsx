import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useTranslation } from 'react-i18next';
import type { MotifCatalogEntry } from '../config/motifsConfig.js';
import type { MotifTier } from '../model/schema.js';
import { getMotifTierProgress } from '../services/motifsState.js';
import { MotifMiniGrid } from './MotifMiniGrid.js';
import { MotifPictogram } from './MotifPictogram.js';

export interface CarnetCardProps {
  readonly entry: MotifCatalogEntry;
  readonly count: number;
  readonly tier: MotifTier;
}

const TIER_RING_SX: Readonly<
  Record<MotifTier, { borderColor: string; chipColor: 'default' | 'warning' | 'info' }>
> = {
  0: { borderColor: 'divider', chipColor: 'default' },
  1: { borderColor: 'warning.dark', chipColor: 'warning' },
  2: { borderColor: 'info.main', chipColor: 'info' },
  3: { borderColor: 'warning.main', chipColor: 'warning' },
};

const TIER_KEYS: Readonly<Record<1 | 2 | 3, string>> = {
  1: 'motifs.tiers.bronze',
  2: 'motifs.tiers.silver',
  3: 'motifs.tiers.gold',
};

const UNDISCOVERED_SX = {
  borderStyle: 'dashed',
  borderWidth: 2,
  borderColor: 'divider',
  bgcolor: 'background.default',
  minHeight: 196,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  p: 1.5,
  opacity: 0.72,
} as const;

function UndiscoveredCard({ id }: { readonly id: string }): ReactNode {
  return (
    <Card
      variant="outlined"
      data-testid={`carnet-card-${id}`}
      data-discovered="false"
      sx={UNDISCOVERED_SX}
    >
      <LockOutlinedIcon sx={{ fontSize: 32, color: 'text.disabled' }} />
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        ?
      </Typography>
    </Card>
  );
}

function DiscoveredContent({
  entry,
  count,
  tier,
  replayKey,
}: {
  readonly entry: MotifCatalogEntry;
  readonly count: number;
  readonly tier: 1 | 2 | 3;
  readonly replayKey: number;
}): ReactNode {
  const { t } = useTranslation();
  const style = TIER_RING_SX[tier];
  const progress = getMotifTierProgress(count, tier);
  const progressLabel =
    tier === 3
      ? t('motifs.mastered', { count })
      : t('motifs.progressCount', { current: progress.current, target: progress.target });

  return (
    <>
      <MotifMiniGrid motifId={entry.id} replayKey={replayKey} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <MotifPictogram motifId={entry.id} filled size={16} />
        <Typography variant="subtitle2" sx={{ fontWeight: 700, textAlign: 'center' }}>
          {t(entry.nameKey)}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Chip size="small" color={style.chipColor} label={t(TIER_KEYS[tier])} />
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
          {progressLabel}
        </Typography>
      </Box>
    </>
  );
}

export function CarnetCard({ entry, count, tier }: CarnetCardProps): ReactNode {
  const { t } = useTranslation();
  const [replayKey, setReplayKey] = useState(0);
  if (count === 0 || tier === 0) return <UndiscoveredCard id={entry.id} />;

  const style = TIER_RING_SX[tier];
  return (
    <Card
      variant="outlined"
      data-testid={`carnet-card-${entry.id}`}
      data-discovered="true"
      data-tier={tier}
      sx={{ borderWidth: 2, borderColor: style.borderColor, borderRadius: 3, overflow: 'hidden' }}
    >
      <CardActionArea
        onClick={() => setReplayKey((k) => k + 1)}
        aria-label={t(entry.nameKey)}
        sx={{
          p: 1.5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          minHeight: 196,
        }}
      >
        <DiscoveredContent entry={entry} count={count} tier={tier} replayKey={replayKey} />
      </CardActionArea>
    </Card>
  );
}
