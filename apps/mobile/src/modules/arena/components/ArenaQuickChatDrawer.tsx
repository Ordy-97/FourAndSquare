import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import { ARENA_QUICK_CHAT_IDS, type ArenaQuickChatId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

export interface ArenaQuickChatDrawerProps {
  readonly open: boolean;
  readonly cooldownSeconds: number;
  readonly onClose: () => void;
  readonly onSend: (messageId: ArenaQuickChatId) => Promise<void>;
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
          sx={{ minHeight: 44, justifyContent: 'flex-start', textAlign: 'left' }}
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
  const { t } = useTranslation();
  return (
    <Drawer anchor="bottom" open={open} onClose={onClose} data-testid="arena-quick-chat-drawer">
      <Box sx={{ p: 2, maxWidth: 440, mx: 'auto', width: '100%' }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {t('arena.quickChatTitle')}
          </Typography>
          {cooldownSeconds > 0 && (
            <Typography variant="caption" color="warning.main" sx={{ fontWeight: 700 }}>
              {t('arena.quickChatCooldown', { seconds: cooldownSeconds })}
            </Typography>
          )}
        </Box>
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
