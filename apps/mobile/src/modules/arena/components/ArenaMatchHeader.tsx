import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import { useTranslation } from 'react-i18next';
import {
  formatTerrainSquareSizeLabel,
  hasSquareSizeRestriction,
} from '../../../shared/ui/index.js';
import type { ArenaRoom } from '../model/index.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaMatchHeaderProps {
  readonly room: ArenaRoom;
  readonly onRequestAbandon: () => void;
}

function formatHeaderTerrainChip(
  room: ArenaRoom,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  const rows = room.gameState.gridRows ?? room.gridRows ?? room.gridSize;
  const cols = room.gameState.gridCols ?? room.gridCols ?? room.gridSize;
  const sq = room.gameState.squareSizes ?? room.squareSizes;
  const sizeLabel = formatTerrainSquareSizeLabel(sq, t);
  return sizeLabel ? `${rows}×${cols} · ${sizeLabel}` : `${rows}×${cols}`;
}

function HeaderTitleChips({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
  const hasSizeRestriction = hasSquareSizeRestriction(
    room.gameState.squareSizes ?? room.squareSizes,
  );
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <Typography variant="subtitle1" component="h1" sx={{ fontWeight: 800 }} noWrap>
        {t('nav.arena')}
      </Typography>
      <Chip
        size="small"
        label={room.code}
        variant="outlined"
        color="primary"
        data-testid="arena-match-code-chip"
        sx={{ fontWeight: 800, letterSpacing: '0.1em' }}
      />
      <Chip
        size="small"
        label={formatHeaderTerrainChip(room, t)}
        variant="outlined"
        color={hasSizeRestriction ? 'primary' : 'default'}
        data-testid="arena-match-terrain-chip"
        sx={{ fontWeight: 800 }}
      />
      {room.potAmount > 0 && (
        <Chip
          size="small"
          icon={<MonetizationOnOutlinedIcon />}
          label={room.potAmount}
          color="warning"
          variant="outlined"
          data-testid="arena-match-pot-chip"
        />
      )}
    </Box>
  );
}

export function ArenaMatchHeader({ room, onRequestAbandon }: ArenaMatchHeaderProps): ReactNode {
  const { t } = useTranslation();
  const canAbandon = room.status === 'playing' || room.status === 'ready';
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1,
        py: 0.5,
        gap: 1,
      }}
    >
      <HeaderTitleChips room={room} />
      {canAbandon && (
        <IconButton
          color="error"
          onClick={onRequestAbandon}
          aria-label={t('arena.abandonButton')}
          data-testid="arena-abandon-btn"
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <FlagOutlinedIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

export function FloatingChatLane({ onOpenChat }: { readonly onOpenChat: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="arena-floating-chat-lane"
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        px: 1,
        py: 0.25,
        flexShrink: 0,
      }}
    >
      <IconButton
        onClick={onOpenChat}
        aria-label={t('arena.quickChatTitle')}
        data-testid="arena-open-chat-btn"
        className={styles.floatingChatFab}
      >
        <ChatBubbleOutlineIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
