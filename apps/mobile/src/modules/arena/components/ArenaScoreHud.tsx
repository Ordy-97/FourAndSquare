import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { ArenaPlayerPill } from './ArenaPlayerPill.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaScoreHudProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly turnRemainingMs: number;
  readonly bubbles: Readonly<Record<PlayerId, ArenaChatMessage | null>>;
  readonly isMuted: boolean;
  readonly onToggleMute: () => void;
}

export interface HudPlayerSlot {
  readonly role: PlayerId;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly score: number;
}

export function buildOrderedHudPlayers(
  room: ArenaRoom,
  myRole: PlayerId | null,
): readonly [HudPlayerSlot, HudPlayerSlot] {
  const p1: HudPlayerSlot = {
    role: 'player1',
    pseudo: room.hostPseudo,
    avatarSeed: room.hostAvatar,
    score: room.gameState.scores.player1,
  };
  const p2: HudPlayerSlot = {
    role: 'player2',
    pseudo: room.guestPseudo ?? '...',
    avatarSeed: room.guestAvatar ?? 'cobalt',
    score: room.gameState.scores.player2,
  };
  return myRole === 'player2' ? [p2, p1] : [p1, p2];
}

function ArenaTurnBar({
  room,
  turnRemainingMs,
}: {
  readonly room: ArenaRoom;
  readonly turnRemainingMs: number;
}): ReactNode {
  if (room.status !== 'playing') return null;
  const totalMs = room.turnSeconds * 1000;
  const percent = totalMs > 0 ? Math.max(0, Math.min(100, (turnRemainingMs / totalMs) * 100)) : 0;
  const seconds = Math.ceil(turnRemainingMs / 1000);
  const isAlert = turnRemainingMs <= 3000;
  const barColor = isAlert ? 'error' : room.activePlayer === 'player1' ? 'primary' : 'secondary';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} data-testid="arena-turn-timer">
      <LinearProgress
        variant="determinate"
        value={percent}
        color={barColor}
        sx={{ flex: 1, height: 6, borderRadius: 3 }}
      />
      <Typography
        variant="caption"
        data-testid="arena-turn-timer-seconds"
        color={isAlert ? 'error.main' : 'text.secondary'}
        sx={{ fontWeight: 800, minWidth: 32, textAlign: 'right' }}
      >
        {seconds} s
      </Typography>
    </Box>
  );
}

function HudSlotPill({
  slot,
  side,
  props,
}: {
  readonly slot: HudPlayerSlot;
  readonly side: 'left' | 'right';
  readonly props: ArenaScoreHudProps;
}): ReactNode {
  const isPlaying = props.room.status === 'playing';
  return (
    <ArenaPlayerPill
      role={slot.role}
      side={side}
      pseudo={slot.pseudo}
      avatarSeed={slot.avatarSeed}
      score={slot.score}
      isActive={isPlaying && props.room.activePlayer === slot.role}
      isMe={props.myRole === slot.role}
      timeouts={props.room.consecutiveTimeouts[slot.role] ?? 0}
      bubble={props.bubbles[slot.role]}
      isMuted={props.isMuted}
      onToggleMute={props.onToggleMute}
    />
  );
}

export function ArenaScoreHud(props: ArenaScoreHudProps): ReactNode {
  const { t } = useTranslation();
  const [leftSlot, rightSlot] = buildOrderedHudPlayers(props.room, props.myRole);
  return (
    <Box
      sx={{
        px: 1,
        pb: 0.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        position: 'relative',
        zIndex: 20,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <HudSlotPill slot={leftSlot} side="left" props={props} />
        <Box className={styles.vsBadge} sx={{ width: 26, height: 26, fontSize: '0.64rem' }}>
          {t('arena.vsLabel')}
        </Box>
        <HudSlotPill slot={rightSlot} side="right" props={props} />
      </Box>
      <ArenaTurnBar room={props.room} turnRemainingMs={props.turnRemainingMs} />
    </Box>
  );
}
