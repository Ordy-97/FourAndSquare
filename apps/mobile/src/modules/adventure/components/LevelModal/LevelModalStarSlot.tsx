import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import BalanceOutlinedIcon from '@mui/icons-material/BalanceOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import StarIcon from '@mui/icons-material/Star';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import type { StarChallenge, StarSlotsConfig } from '@fourandsquare/game-core';
import { MotifPictogram } from '../../../motifs/index.js';

export type StarSlotKind = 'win' | 'motif' | 'challenge';

const SLOT_BASE_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.5,
  minWidth: 44,
  minHeight: 44,
  p: 0.75,
  border: '1px solid',
  borderRadius: 2,
  cursor: 'pointer',
  '&:hover': { bgcolor: 'action.hover' },
} as const;

export function ChallengeConditionIcon({
  kind,
  size = 22,
}: {
  readonly kind: StarChallenge['kind'];
  readonly size?: number;
}): ReactNode {
  const sx = { fontSize: size };
  if (kind === 'seconds') return <TimerOutlinedIcon sx={sx} />;
  if (kind === 'margin') return <BalanceOutlinedIcon sx={sx} />;
  if (kind === 'noBonus') return <BlockOutlinedIcon sx={sx} />;
  return <TouchAppOutlinedIcon sx={sx} />;
}

export function renderSlotConditionIcon(
  slot: StarSlotKind,
  starSlots: StarSlotsConfig,
  size = 24,
): ReactNode {
  if (slot === 'win') return <EmojiEventsOutlinedIcon sx={{ fontSize: size }} />;
  if (slot === 'motif') return <MotifPictogram motifId={starSlots.motif} size={size} />;
  return <ChallengeConditionIcon kind={starSlots.challenge.kind} size={size} />;
}

export function formatChallengeLabel(
  challenge: StarChallenge,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  if (challenge.kind === 'noBonus') return t('motifs.slotLabels.noBonus');
  return t(`motifs.slotLabels.${challenge.kind}`, { value: challenge.value ?? 0 });
}

export function StarSlotButton({
  slot,
  earned,
  label,
  starSlots,
  onOpen,
}: {
  readonly slot: StarSlotKind;
  readonly earned: boolean;
  readonly label: string;
  readonly starSlots: StarSlotsConfig;
  readonly onOpen: (el: HTMLElement, slot: StarSlotKind) => void;
}): ReactNode {
  return (
    <Box
      component="button"
      type="button"
      data-testid={`star-slot-${slot}`}
      data-earned={String(earned)}
      aria-label={label}
      onClick={(e) => onOpen(e.currentTarget, slot)}
      sx={{
        ...SLOT_BASE_SX,
        borderColor: earned ? 'warning.main' : 'divider',
        bgcolor: earned ? 'rgb(var(--mui-palette-warning-mainChannel) / 0.1)' : 'transparent',
        color: earned ? 'warning.main' : 'text.secondary',
      }}
    >
      {earned ? (
        <StarIcon sx={{ fontSize: 28, color: 'warning.main' }} />
      ) : (
        renderSlotConditionIcon(slot, starSlots, 24)
      )}
      <Typography variant="caption" noWrap sx={{ fontSize: '11px', maxWidth: '100%' }}>
        {label}
      </Typography>
    </Box>
  );
}
