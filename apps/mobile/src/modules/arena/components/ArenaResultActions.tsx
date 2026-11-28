import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ReplayIcon from '@mui/icons-material/Replay';
import { useTranslation } from 'react-i18next';
import { tactileCtaSx } from './arenaButtonSx.js';

const RELANCE_SX = { minHeight: 46, flexShrink: 0, borderRadius: '14px', fontWeight: 800 } as const;
const REMATCH_SX = tactileCtaSx('primary', 46);

export interface ResultActionsProps {
  readonly iReady: boolean;
  readonly rematchLabel: string;
  readonly onRematch: () => void;
  readonly onRelance: () => void;
  readonly onBack: () => void;
}

export function ResultActions(p: ResultActionsProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="contained"
          fullWidth
          disabled={p.iReady}
          startIcon={<ReplayIcon />}
          data-testid="arena-rematch-btn"
          onClick={p.onRematch}
          sx={REMATCH_SX}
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
