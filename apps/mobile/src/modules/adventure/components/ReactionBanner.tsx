import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import { useTranslation } from 'react-i18next';
import type { ActiveReaction } from '../services/reactionQueue.js';

export interface ReactionBannerProps {
  readonly reaction: ActiveReaction | null;
}

const SLOT_SX = {
  minHeight: 30,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  px: 1,
  py: 0.25,
  overflow: 'visible',
} as const;

const CHIP_SX = {
  fontWeight: 900,
  fontSize: '0.78rem',
  maxWidth: '100%',
  height: 'auto',
  py: 0.25,
  animation: 'fasPopIn 180ms cubic-bezier(0.2, 0.9, 0.3, 1)',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  '& .MuiChip-label': { whiteSpace: 'normal', textAlign: 'center', px: 1.25 },
} as const;

export function ReactionBanner({ reaction }: ReactionBannerProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      role="status"
      aria-live="polite"
      data-testid="reaction-banner"
      data-reaction-kind={reaction?.kind ?? undefined}
      sx={SLOT_SX}
    >
      {reaction ? (
        <Chip
          key={reaction.id}
          size="small"
          color={reaction.tone ?? 'primary'}
          label={reaction.params ? t(reaction.key, reaction.params) : t(reaction.key)}
          sx={CHIP_SX}
        />
      ) : null}
    </Box>
  );
}
