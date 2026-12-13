import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import type { StarChallenge, StarSlotsConfig } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { MotifMiniGrid } from '../../../motifs/index.js';
import {
  ChallengeConditionIcon,
  formatChallengeLabel,
  type StarSlotKind,
} from './LevelModalStarSlot.js';

const MEDALLION_BOX_SX = {
  width: 36,
  height: 36,
  flexShrink: 0,
  borderRadius: '10px',
  display: 'grid',
  placeItems: 'center',
  background: 'var(--fas-arena-icon-badge-bg)',
  border: '1px solid var(--fas-arena-icon-badge-border)',
  boxShadow: 'var(--fas-arena-icon-badge-shadow)',
} as const;
const POPOVER_PAPER_SX = {
  p: 1.75,
  maxWidth: 264,
  borderRadius: '16px',
  border: '1.5px solid',
  borderColor: 'divider',
  boxShadow: 'var(--fas-arena-card-shadow)',
} as const;

function formatChallengeHelp(
  challenge: StarChallenge,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  return challenge.kind === 'noBonus'
    ? t('motifs.slotHelp.noBonus')
    : t(`motifs.slotHelp.${challenge.kind}`, { value: challenge.value ?? 0 });
}

function TextInfoRow({
  testId,
  icon,
  color,
  title,
  body,
}: {
  readonly testId?: string;
  readonly icon: ReactNode;
  readonly color: string;
  readonly title: string;
  readonly body: string;
}): ReactNode {
  return (
    <Box data-testid={testId} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Box sx={{ ...MEDALLION_BOX_SX, color }}>{icon}</Box>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3 }}
        >
          {body}
        </Typography>
      </Box>
    </Box>
  );
}

function MotifPopoverBody({ motifId }: { readonly motifId: StarSlotsConfig['motif'] }): ReactNode {
  const { t } = useTranslation();
  const [replayKey, setReplayKey] = useState(0);
  return (
    <Box
      data-testid="star-slot-motif-popover"
      onClick={() => setReplayKey((k) => k + 1)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        cursor: 'pointer',
      }}
    >
      <Chip
        size="small"
        label={t('motifs.motifTag')}
        color="primary"
        variant="outlined"
        sx={{ height: 22, fontSize: '11px', fontWeight: 700 }}
      />
      <MotifMiniGrid motifId={motifId} size="lg" loop replayKey={replayKey} />
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 800, lineHeight: 1.2, textAlign: 'center' }}
      >
        {t(`motifs.names.${motifId}`)}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: 'center', lineHeight: 1.35 }}
      >
        {t(`motifs.descriptions.${motifId}`)}
      </Typography>
    </Box>
  );
}

function TextPopoverContent({
  slot,
  starSlots,
}: {
  readonly slot: StarSlotKind | null;
  readonly starSlots: StarSlotsConfig;
}): ReactNode {
  const { t } = useTranslation();
  if (slot === 'motif') return <MotifPopoverBody motifId={starSlots.motif} />;
  if (slot === 'challenge') {
    return (
      <TextInfoRow
        testId="star-slot-challenge-popover"
        icon={<ChallengeConditionIcon kind={starSlots.challenge.kind} size={20} />}
        color="primary.main"
        title={formatChallengeLabel(starSlots.challenge, t)}
        body={formatChallengeHelp(starSlots.challenge, t)}
      />
    );
  }
  if (slot === 'win') {
    return (
      <TextInfoRow
        icon={<EmojiEventsOutlinedIcon sx={{ fontSize: 20 }} />}
        color="warning.main"
        title={t('motifs.slotLabels.win')}
        body={t('motifs.slotHelp.win')}
      />
    );
  }
  return null;
}

export function StarSlotPopover({
  anchorEl,
  slot,
  starSlots,
  onClose,
}: {
  readonly anchorEl: HTMLElement | null;
  readonly slot: StarSlotKind | null;
  readonly starSlots: StarSlotsConfig;
  readonly onClose: () => void;
}): ReactNode {
  return (
    <Popover
      open={Boolean(anchorEl && slot)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{ paper: { sx: POPOVER_PAPER_SX } }}
    >
      <TextPopoverContent slot={slot} starSlots={starSlots} />
    </Popover>
  );
}
