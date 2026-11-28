import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';

export interface ArenaMatchHeaderProps {
  readonly room: ArenaRoom;
  readonly onOpenChat: () => void;
  readonly onRequestAbandon: () => void;
}

function HeaderTitleChips({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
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

function HeaderActions({
  playing,
  onOpenChat,
  onRequestAbandon,
}: {
  readonly playing: boolean;
  readonly onOpenChat: () => void;
  readonly onRequestAbandon: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
      <IconButton
        onClick={onOpenChat}
        aria-label={t('arena.quickChatTitle')}
        data-testid="arena-open-chat-btn"
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ChatBubbleOutlineIcon fontSize="small" />
      </IconButton>
      {playing && (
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

export function ArenaMatchHeader({
  room,
  onOpenChat,
  onRequestAbandon,
}: ArenaMatchHeaderProps): ReactNode {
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
      <HeaderActions
        playing={room.status === 'playing'}
        onOpenChat={onOpenChat}
        onRequestAbandon={onRequestAbandon}
      />
    </Box>
  );
}
