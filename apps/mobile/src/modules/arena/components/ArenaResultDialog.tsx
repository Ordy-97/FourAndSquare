import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { PlayerId } from '@fourandsquare/game-core';
import { GameModal } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { useArenaConfetti } from '../hooks/useArenaConfetti.js';
import type { ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { ResultActions, ResultPayoutCard } from './ArenaResultActions.js';
import { computeArenaResultView } from './arenaResultModel.js';
import { ResultHeroBanner, ResultScoreboard } from './ArenaResultParts.js';

export interface ArenaResultDialogProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly isResultReady?: boolean;
  readonly bubbles: Readonly<Record<PlayerId, ArenaChatMessage | null>>;
  readonly onRequestRematch: () => Promise<void>;
  readonly onSendRelanceChat: () => Promise<void>;
  readonly onBackToArena: () => void;
  readonly onDiscoverAdventure?: () => void;
}

export function ArenaResultDialog(props: ArenaResultDialogProps): ReactNode {
  const { t } = useTranslation();
  const { room, myRole } = props;
  const ready = props.isResultReady ?? true;
  const v =
    ready && room.status === 'finished' && myRole ? computeArenaResultView(room, myRole, t) : null;
  useArenaConfetti(Boolean(v?.iWon));
  if (!v) return null;

  return (
    <GameModal
      open={true}
      variant={v.modalVariant}
      data-testid="arena-result-dialog"
      paperSx={{ p: 0, maxWidth: 360 }}
    >
      <ResultHeroBanner room={room} v={v} />
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, textAlign: 'center' }}>
        <ResultScoreboard items={v.scoreItems} bubbles={props.bubbles} />
        <ResultPayoutCard payoutColor={v.payoutColor} payoutText={v.payoutText} xpGain={v.xpGain} />
        <ResultActions
          iReady={v.iReady}
          rematchLabel={v.rematchLabel}
          rematchTone={v.rematchTone}
          onRematch={() => void props.onRequestRematch()}
          onRelance={() => void props.onSendRelanceChat()}
          onBack={props.onBackToArena}
          onDiscoverAdventure={props.onDiscoverAdventure}
        />
      </Box>
    </GameModal>
  );
}
