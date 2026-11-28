import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { ARENA_QUICK_CHAT_IDS, type ArenaQuickChatId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import styles from './ArenaStyles.module.scss';

export interface ArenaQuickChatDrawerProps {
  readonly open: boolean;
  readonly cooldownSeconds: number;
  readonly onClose: () => void;
  readonly onSend: (messageId: ArenaQuickChatId) => Promise<void>;
}

const OPT_SX = {
  minHeight: 44,
  justifyContent: 'flex-start',
  textAlign: 'left',
  borderRadius: '14px',
  fontWeight: 800,
  flexDirection: 'row',
} as const;

function DrawerHeader({ cooldownSeconds }: { readonly cooldownSeconds: number }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <ChatBubbleOutlineIcon fontSize="small" color="primary" />
        <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
          {t('arena.quickChatTitle')}
        </Typography>
      </Box>
      {cooldownSeconds > 0 && (
        <Chip
          size="small"
          color="warning"
          label={t('arena.quickChatCooldown', { seconds: cooldownSeconds })}
          sx={{ fontWeight: 800 }}
        />
      )}
    </Box>
  );
}

function ChatGrid({
  cooldownSeconds,
  onPick,
}: {
  readonly cooldownSeconds: number;
  readonly onPick: (id: ArenaQuickChatId) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
      {ARENA_QUICK_CHAT_IDS.map((id) => (
        <Button
          key={id}
          variant="outlined"
          disabled={cooldownSeconds > 0}
          data-testid={`arena-chat-option-${id}`}
          onClick={() => onPick(id)}
          className={styles.optionTile}
          sx={OPT_SX}
        >
          {t(`arena.chat.${id}`)}
        </Button>
      ))}
    </Box>
  );
}

export function ArenaQuickChatDrawer({
  open,
  cooldownSeconds,
  onClose,
  onSend,
}: ArenaQuickChatDrawerProps): ReactNode {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      data-testid="arena-quick-chat-drawer"
      slotProps={{ paper: { sx: { borderTopLeftRadius: 20, borderTopRightRadius: 20 } } }}
    >
      <Box sx={{ p: 2, pt: 1.25, maxWidth: 440, mx: 'auto', width: '100%' }}>
        <Box
          sx={{ width: 38, height: 4, borderRadius: 2, bgcolor: 'divider', mx: 'auto', mb: 1.5 }}
        />
        <DrawerHeader cooldownSeconds={cooldownSeconds} />
        <ChatGrid
          cooldownSeconds={cooldownSeconds}
          onPick={(id) => {
            void onSend(id);
            onClose();
          }}
        />
      </Box>
    </Drawer>
  );
}
