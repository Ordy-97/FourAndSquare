import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { MotifMiniGrid } from '../../../motifs/index.js';
import {
  ChallengeConditionIcon,
  formatChallengeLabel,
  type StarSlotKind,
} from './LevelModalStarSlot.js';

function MotifPopoverBody({ motifId }: { readonly motifId: StarSlotsConfig['motif'] }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="star-slot-motif-popover"
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}
    >
      <MotifMiniGrid motifId={motifId} />
      <Typography variant="subtitle2" sx={{ fontWeight: 700, textAlign: 'center' }}>
        {t(`motifs.names.${motifId}`)}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
        {t(`motifs.descriptions.${motifId}`)}
      </Typography>
    </Box>
  );
}

function ChallengePopoverBody({
  challenge,
}: {
  readonly challenge: StarSlotsConfig['challenge'];
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="star-slot-challenge-popover"
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      <ChallengeConditionIcon kind={challenge.kind} size={20} />
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        {formatChallengeLabel(challenge, t)}
      </Typography>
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
  const { t } = useTranslation();
  return (
    <Popover
      open={Boolean(anchorEl && slot)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{ paper: { sx: { p: 1.5, maxWidth: 220, borderRadius: 2.5 } } }}
    >
      {slot === 'motif' && <MotifPopoverBody motifId={starSlots.motif} />}
      {slot === 'challenge' && <ChallengePopoverBody challenge={starSlots.challenge} />}
      {slot === 'win' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EmojiEventsOutlinedIcon color="warning" fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {t('motifs.slotLabels.win')}
          </Typography>
        </Box>
      )}
    </Popover>
  );
}
