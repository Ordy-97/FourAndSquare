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
  if (challenge.kind === 'noBonus') return t('motifs.slotHelp.noBonus');
  return t(`motifs.slotHelp.${challenge.kind}`, { value: challenge.value ?? 0 });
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

function ChallengePopoverBody({ challenge }: { readonly challenge: StarChallenge }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="star-slot-challenge-popover"
      sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
    >
      <Box sx={{ ...MEDALLION_BOX_SX, color: 'primary.main' }}>
        <ChallengeConditionIcon kind={challenge.kind} size={20} />
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {formatChallengeLabel(challenge, t)}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3 }}
        >
          {formatChallengeHelp(challenge, t)}
        </Typography>
      </Box>
    </Box>
  );
}

function WinPopoverBody(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Box sx={{ ...MEDALLION_BOX_SX, color: 'warning.main' }}>
        <EmojiEventsOutlinedIcon sx={{ fontSize: 20 }} />
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {t('motifs.slotLabels.win')}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', lineHeight: 1.3 }}
        >
          {t('motifs.slotHelp.win')}
        </Typography>
      </Box>
    </Box>
  );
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
      {slot === 'motif' && <MotifPopoverBody motifId={starSlots.motif} />}
      {slot === 'challenge' && <ChallengePopoverBody challenge={starSlots.challenge} />}
      {slot === 'win' && <WinPopoverBody />}
    </Popover>
  );
}
