import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import type { ArenaEndReason, PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';

export interface ArenaResultDialogProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly onRequestRematch: () => Promise<void>;
  readonly onSendRelanceChat: () => Promise<void>;
  readonly onBackToArena: () => void;
}

const REASON_KEY: Readonly<Record<ArenaEndReason, string>> = {
  gridFull: 'arena.reasonGridFull',
  noPotentialSquares: 'arena.reasonNoPotential',
  targetScoreReached: 'arena.reasonTargetReached',
  forfeitTimeout: 'arena.reasonForfeitTimeout',
  forfeitDisconnect: 'arena.reasonForfeitDisconnect',
  abandon: 'arena.reasonAbandon',
};

function resolvePayoutText(
  room: ArenaRoom,
  iWon: boolean,
  net: number,
  t: (k: string, o?: Record<string, unknown>) => string,
): string {
  if (room.stakeAmount === 0) return t('arena.payoutFree');
  if (room.winner === 'draw') return t('arena.payoutDraw', { stake: room.stakeAmount });
  if (iWon) return t('arena.payoutWon', { net, pot: room.potAmount });
  return t('arena.payoutLost', { stake: room.stakeAmount });
}

function resolveRematchLabel(iReady: boolean, oppReady: boolean, t: (k: string) => string): string {
  if (iReady) return t('arena.rematchWaiting');
  if (oppReady) return t('arena.rematchOpponentReady');
  return t('arena.rematchButton');
}

function resolveResultVisuals(isDraw: boolean, iWon: boolean) {
  if (isDraw) {
    return {
      titleKey: 'arena.drawTitle',
      iconColor: 'primary' as const,
      payoutColor: 'text.primary',
    };
  }
  if (iWon) {
    return {
      titleKey: 'arena.victoryTitle',
      iconColor: 'warning' as const,
      payoutColor: 'success.main',
    };
  }
  return { titleKey: 'arena.defeatTitle', iconColor: 'action' as const, payoutColor: 'error.main' };
}

function computeResultView(
  room: ArenaRoom,
  myRole: PlayerId,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const isDraw = room.winner === 'draw';
  const iWon = room.winner === myRole;
  const visuals = resolveResultVisuals(isDraw, iWon);
  const mySet = room.settlement
    ? myRole === 'player1'
      ? room.settlement.player1
      : room.settlement.player2
    : null;
  const iReady = myRole === 'player1' ? room.rematchHostReady : room.rematchGuestReady;
  const oppReady = myRole === 'player1' ? room.rematchGuestReady : room.rematchHostReady;
  return {
    ...visuals,
    isDraw,
    iWon,
    xpGain: mySet?.xpGain ?? 0,
    iReady,
    rematchLabel: resolveRematchLabel(iReady, oppReady, t),
    payoutText: resolvePayoutText(room, iWon, mySet?.coinsNet ?? room.stakeAmount, t),
  };
}

function ResultActions(props: {
  readonly iReady: boolean;
  readonly rematchLabel: string;
  readonly onRematch: () => void;
  readonly onRelance: () => void;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button
          variant="contained"
          fullWidth
          disabled={props.iReady}
          startIcon={<ReplayIcon />}
          data-testid="arena-rematch-btn"
          onClick={props.onRematch}
          sx={{ minHeight: 46 }}
        >
          {props.rematchLabel}
        </Button>
        <Button
          variant="outlined"
          startIcon={<ChatBubbleOutlineIcon />}
          data-testid="arena-relance-chat-btn"
          onClick={props.onRelance}
          sx={{ minHeight: 46, flexShrink: 0 }}
        >
          {t('arena.rematchPromptChat')}
        </Button>
      </Box>
      <Button
        variant="text"
        fullWidth
        data-testid="arena-back-hub-btn"
        onClick={props.onBack}
        sx={{ minHeight: 44 }}
      >
        {t('arena.backToArena')}
      </Button>
    </>
  );
}

export function ArenaResultDialog({
  room,
  myRole,
  onRequestRematch,
  onSendRelanceChat,
  onBackToArena,
}: ArenaResultDialogProps): ReactNode {
  const { t } = useTranslation();
  if (room.status !== 'finished' || !myRole) return null;
  const v = computeResultView(room, myRole, t);

  return (
    <Dialog open={true} fullWidth maxWidth="xs" data-testid="arena-result-dialog">
      <DialogContent
        sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 1.75, p: 3 }}
      >
        <EmojiEventsOutlinedIcon color={v.iconColor} sx={{ fontSize: 44, mx: 'auto' }} />
        <Typography variant="h5" sx={{ fontWeight: 800 }} data-testid="arena-result-title">
          {t(v.titleKey)}
        </Typography>
        {room.endReason && (
          <Typography variant="body2" color="text.secondary">
            {t(REASON_KEY[room.endReason])}
          </Typography>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Chip color="primary" label={`${room.hostPseudo}: ${room.gameState.scores.player1}`} />
          <Chip
            color="secondary"
            label={`${room.guestPseudo ?? '...'}: ${room.gameState.scores.player2}`}
          />
        </Box>
        <Typography
          variant="subtitle2"
          color={v.payoutColor}
          data-testid="arena-result-payout"
          sx={{ fontWeight: 700 }}
        >
          {v.payoutText}
        </Typography>
        {v.xpGain > 0 && (
          <Chip
            size="small"
            variant="outlined"
            label={t('arena.xpEarned', { xp: v.xpGain })}
            sx={{ mx: 'auto' }}
          />
        )}
        <ResultActions
          iReady={v.iReady}
          rematchLabel={v.rematchLabel}
          onRematch={() => void onRequestRematch()}
          onRelance={() => void onSendRelanceChat()}
          onBack={onBackToArena}
        />
      </DialogContent>
    </Dialog>
  );
}
