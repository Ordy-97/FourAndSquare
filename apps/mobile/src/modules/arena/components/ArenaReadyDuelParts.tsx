import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import { formatArenaTerrainLabel } from './arenaTerrainDisplay.js';
import { TerrainUpdateBanner } from './TerrainUpdateBanner.js';
import duelStyles from './ArenaDuelStyles.module.scss';

export interface DuelFighterSlot {
  readonly role: PlayerId;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly isMe: boolean;
  readonly isReady: boolean;
}

export function buildOrderedFighters(
  room: ArenaRoom,
  myRole: PlayerId | null,
): readonly [DuelFighterSlot, DuelFighterSlot] {
  const host: DuelFighterSlot = {
    role: 'player1',
    pseudo: room.hostPseudo,
    avatarSeed: room.hostAvatar,
    isMe: myRole === 'player1',
    isReady: room.readyHost,
  };
  const guest: DuelFighterSlot = {
    role: 'player2',
    pseudo: room.guestPseudo ?? '...',
    avatarSeed: room.guestAvatar ?? 'cobalt',
    isMe: myRole === 'player2',
    isReady: room.readyGuest,
  };
  return myRole === 'player2' ? [guest, host] : [host, guest];
}

export function DuelRulesHeader({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
  const target =
    room.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: room.targetScore });
  const terrainText = formatArenaTerrainLabel(room, t);
  const rulesText = `${terrainText} · ${room.turnSeconds} s · ${target}`;
  return (
    <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
        {t('arena.duelReadyTitle')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
        {t('arena.duelReadySubtitle')}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        <Chip
          size="small"
          variant="outlined"
          data-testid="arena-terrain-chip"
          label={rulesText}
          sx={{ fontWeight: 800 }}
        />
        {room.potAmount > 0 && (
          <Chip
            size="small"
            color="warning"
            icon={<EmojiEventsIcon fontSize="small" />}
            label={t('arena.tierPotBadge', { pot: room.potAmount })}
            sx={{ fontWeight: 900 }}
          />
        )}
      </Box>
      <TerrainUpdateBanner minAppVersion={room.minAppVersion} />
    </Box>
  );
}

function FighterReadyChip({
  role,
  isReady,
}: {
  readonly role: PlayerId;
  readonly isReady: boolean;
}) {
  const { t } = useTranslation();
  const badgeCls = isReady ? duelStyles.readyBadgeOk : duelStyles.readyBadgeWait;
  const icon = isReady ? (
    <CheckCircleIcon fontSize="small" />
  ) : (
    <HourglassEmptyIcon fontSize="small" />
  );
  const key = isReady ? 'arena.playerReadyBadge' : 'arena.playerWaitingBadge';
  return (
    <Chip
      size="small"
      icon={icon}
      label={t(key)}
      className={badgeCls}
      data-testid={`arena-ready-status-${role}`}
      sx={{ fontWeight: 900 }}
    />
  );
}

export function DuelFighterCard({
  fighter,
  side,
}: {
  readonly fighter: DuelFighterSlot;
  readonly side: 'left' | 'right';
}): ReactNode {
  const { t } = useTranslation();
  const borderColor = fighter.role === 'player1' ? 'primary.main' : 'secondary.main';
  const sideCls = side === 'left' ? duelStyles.duelFighterLeft : duelStyles.duelFighterRight;
  const readyCls = fighter.isReady ? duelStyles.duelFighterReady : '';
  const cls = [duelStyles.duelFighterCard, sideCls, readyCls].filter(Boolean).join(' ');
  return (
    <Box className={cls} data-testid={`arena-duel-fighter-${fighter.role}`}>
      <Avatar
        src={getArenaAvatarDataUri(fighter.avatarSeed)}
        alt={fighter.pseudo}
        sx={{ width: 64, height: 64, border: '3px solid', borderColor }}
      />
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 900, textAlign: 'center', overflowWrap: 'anywhere', lineHeight: 1.15 }}
      >
        {fighter.pseudo}
      </Typography>
      {fighter.isMe && (
        <Chip size="small" label={t('arena.youTag')} sx={{ height: 20, fontWeight: 800 }} />
      )}
      <FighterReadyChip role={fighter.role} isReady={fighter.isReady} />
    </Box>
  );
}
