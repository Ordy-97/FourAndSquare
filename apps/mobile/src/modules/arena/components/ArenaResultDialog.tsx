import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';
import { ResultActions } from './ArenaResultActions.js';
import { ARENA_END_REASON_KEY, computeArenaResultView } from './arenaResultModel.js';

export interface ArenaResultDialogProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly onRequestRematch: () => Promise<void>;
  readonly onSendRelanceChat: () => Promise<void>;
  readonly onBackToArena: () => void;
}

const DIALOG_CONTENT_SX = {
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  p: 3,
} as const;

function ResultPayoutRow({
  v,
}: {
  readonly v: ReturnType<typeof computeArenaResultView>;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5 }}>
        {v.scoreItems.map((s) => (
          <Chip key={s.role} color={s.color} label={s.label} sx={{ fontWeight: 800 }} />
        ))}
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
    </>
  );
}

function ResultSummary({
  room,
  v,
}: {
  readonly room: ArenaRoom;
  readonly v: ReturnType<typeof computeArenaResultView>;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <EmojiEventsOutlinedIcon color={v.iconColor} sx={{ fontSize: 48, mx: 'auto' }} />
      <Typography variant="h5" sx={{ fontWeight: 900 }} data-testid="arena-result-title">
        {t(v.titleKey)}
      </Typography>
      {room.endReason && (
        <Typography variant="body2" color="text.secondary">
          {t(ARENA_END_REASON_KEY[room.endReason])}
        </Typography>
      )}
      <ResultPayoutRow v={v} />
    </>
  );
}

export function ArenaResultDialog(props: ArenaResultDialogProps): ReactNode {
  const { t } = useTranslation();
  const { room, myRole } = props;
  if (room.status !== 'finished' || !myRole) return null;
  const v = computeArenaResultView(room, myRole, t);
  const paperProps = {
    paper: { sx: { borderRadius: 3, borderTop: '5px solid', borderColor: v.topColor } },
  } as const;
  return (
    <Dialog
      open={true}
      fullWidth
      maxWidth="xs"
      data-testid="arena-result-dialog"
      slotProps={paperProps}
    >
      <DialogContent sx={DIALOG_CONTENT_SX}>
        <ResultSummary room={room} v={v} />
        <ResultActions
          iReady={v.iReady}
          rematchLabel={v.rematchLabel}
          onRematch={() => void props.onRequestRematch()}
          onRelance={() => void props.onSendRelanceChat()}
          onBack={props.onBackToArena}
        />
      </DialogContent>
    </Dialog>
  );
}
