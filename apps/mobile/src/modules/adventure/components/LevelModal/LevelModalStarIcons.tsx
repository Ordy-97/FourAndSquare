import type { ReactNode } from 'react';
import BalanceOutlinedIcon from '@mui/icons-material/BalanceOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import type { StarChallenge, StarSlotsConfig } from '@fourandsquare/game-core';
import { MotifPictogram } from '../../../motifs/index.js';

export type StarSlotKind = 'win' | 'motif' | 'challenge';

export function ChallengeConditionIcon({
  kind,
  size = 20,
}: {
  readonly kind: StarChallenge['kind'];
  readonly size?: number;
}): ReactNode {
  if (kind === 'noBonus') return <BlockOutlinedIcon sx={{ fontSize: size }} />;
  if (kind === 'moves') return <TouchAppOutlinedIcon sx={{ fontSize: size }} />;
  if (kind === 'seconds') return <TimerOutlinedIcon sx={{ fontSize: size }} />;
  return <BalanceOutlinedIcon sx={{ fontSize: size }} />;
}

export function renderSlotConditionIcon(
  slot: StarSlotKind,
  starSlots: StarSlotsConfig,
  size = 20,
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
