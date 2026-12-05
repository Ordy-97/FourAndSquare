import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import { useTranslation } from 'react-i18next';
import { tactileCtaSx, type ArenaButtonTone } from './arenaButtonSx.js';
import duelStyles from './ArenaDuelStyles.module.scss';

const RELANCE_SX = { minHeight: 46, flexShrink: 0, borderRadius: '14px', fontWeight: 800 } as const;

export interface ResultActionsProps {
  readonly iReady: boolean;
  readonly rematchLabel: string;
  readonly rematchTone: ArenaButtonTone;
  readonly onRematch: () => void;
  readonly onRelance: () => void;
  readonly onBack: () => void;
  readonly onDiscoverAdventure?: () => void;
}

export function ResultPayoutCard({
  payoutColor,
  payoutText,
  xpGain,
}: {
  readonly payoutColor: string;
  readonly payoutText: string;
  readonly xpGain: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box className={duelStyles.resultPayoutBox}>
      <MonetizationOnOutlinedIcon color="warning" fontSize="small" />
      <Typography
        variant="subtitle2"
        color={payoutColor}
        data-testid="arena-result-payout"
        sx={{ fontWeight: 800 }}
      >
        {payoutText}
      </Typography>
      {xpGain > 0 && (
        <Chip
          size="small"
          color="primary"
          variant="outlined"
          label={t('arena.xpEarned', { xp: xpGain })}
          sx={{ fontWeight: 800 }}
        />
      )}
    </Box>
  );
}

function DiscoverAdventureButton({ onDiscover }: { readonly onDiscover?: () => void }): ReactNode {
  const { t } = useTranslation();
  if (!onDiscover) return null;
  return (
    <Button
      variant="outlined"
      color="secondary"
      fullWidth
      startIcon={<ExploreOutlinedIcon />}
      data-testid="arena-discover-adventure-btn"
      onClick={onDiscover}
      sx={{ minHeight: 46, borderRadius: '14px', fontWeight: 800 }}
    >
      {t('arena.discoverAdventureButton')}
    </Button>
  );
}

export function ResultActions(p: ResultActionsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 0.5 }}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="contained"
          fullWidth
          disabled={p.iReady}
          startIcon={<ReplayIcon />}
          data-testid="arena-rematch-btn"
          onClick={p.onRematch}
          sx={tactileCtaSx(p.rematchTone, 46)}
        >
          {p.rematchLabel}
        </Button>
        <Button
          variant="outlined"
          startIcon={<ChatBubbleOutlineIcon />}
          data-testid="arena-relance-chat-btn"
          onClick={p.onRelance}
          sx={RELANCE_SX}
        >
          {t('arena.rematchPromptChat')}
        </Button>
      </Box>
      <DiscoverAdventureButton onDiscover={p.onDiscoverAdventure} />
      <Button
        variant="text"
        fullWidth
        data-testid="arena-back-hub-btn"
        onClick={p.onBack}
        sx={{ minHeight: 44, fontWeight: 800 }}
      >
        {t('arena.backToArena')}
      </Button>
    </Box>
  );
}
