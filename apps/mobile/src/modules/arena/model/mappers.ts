import { z } from 'zod';
import {
  buildArenaLevelConfig,
  type GameEndResult,
  type GameState,
} from '@fourandsquare/game-core';
import {
  arenaChatRowSchema,
  arenaPlayerRowSchema,
  arenaRoomPreviewRowSchema,
  arenaRoomRowSchema,
} from './schema.js';
import type { ArenaChatMessage, ArenaPlayerProfile, ArenaRoom, ArenaRoomPreview } from './types.js';

export function mapPlayerRow(raw: unknown): ArenaPlayerProfile {
  const row = arenaPlayerRowSchema.parse(raw);
  return {
    id: row.id,
    authUserId: row.auth_user_id,
    pseudo: row.pseudo,
    avatarSeed: row.avatar_seed,
    coins: row.coins,
    xp: row.xp,
    rankPoints: row.rank_points,
    welcomeChestClaimed: row.welcome_chest_claimed,
    isArenaUnlocked: row.is_arena_unlocked,
  };
}

export function mapRoomPreviewRow(raw: unknown): ArenaRoomPreview {
  const row = arenaRoomPreviewRowSchema.parse(raw);
  return {
    code: row.code,
    status: row.status,
    stakeTier: row.stake_tier,
    stakeAmount: row.stake_amount,
    potAmount: row.pot_amount,
    gridSize: row.grid_size,
    turnSeconds: row.turn_seconds,
    targetScore: row.target_score,
    hostPseudo: row.host_pseudo,
    hostAvatar: row.host_avatar,
  };
}

function mapSerializedGameState(gs: z.infer<typeof arenaRoomRowSchema>['game_state']) {
  return {
    ...gs,
    completedSquares: gs.completedSquares.map((s) => ({ ...s, isTilted: s.isTilted ?? false })),
  };
}

export function mapRoomRow(raw: unknown): ArenaRoom {
  const row = arenaRoomRowSchema.parse(raw);
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    stakeTier: row.stake_tier,
    stakeAmount: row.stake_amount,
    potAmount: row.pot_amount,
    gridSize: row.grid_size,
    turnSeconds: row.turn_seconds,
    targetScore: row.target_score,
    hostId: row.host_id,
    guestId: row.guest_id,
    hostPseudo: row.host_pseudo,
    hostAvatar: row.host_avatar,
    guestPseudo: row.guest_pseudo,
    guestAvatar: row.guest_avatar,
    readyHost: row.ready_host,
    readyGuest: row.ready_guest,
    stateVersion: row.state_version,
    gameState: mapSerializedGameState(row.game_state),
    activePlayer: row.active_player,
    movesCount: row.moves_count,
    turnDeadlineAt: row.turn_deadline_at,
    consecutiveTimeouts: row.consecutive_timeouts,
    disconnectedPlayer: row.disconnected_player,
    disconnectDeadlineAt: row.disconnect_deadline_at,
    endReason: row.end_reason,
    winner: row.winner,
    settlement: row.settlement,
    rematchHostReady: row.rematch_host_ready,
    rematchGuestReady: row.rematch_guest_ready,
    rematchRoomCode: row.rematch_room_code,
  };
}

export function mapChatRow(raw: unknown): ArenaChatMessage {
  const row = arenaChatRowSchema.parse(raw);
  return {
    id: row.id,
    roomId: row.room_id,
    senderId: row.sender_id,
    senderRole: row.sender_role,
    messageId: row.message_id,
    createdAt: row.created_at,
  };
}

export const arenaChatListSchema = z.array(arenaChatRowSchema);

export function roomToGameState(room: ArenaRoom): GameState {
  const gs = room.gameState;
  const config = buildArenaLevelConfig({
    stakeTier: room.stakeTier,
    gridSize: room.gridSize,
    turnSeconds: room.turnSeconds,
    targetScore: room.targetScore,
  });
  const endReason = gs.endReason ?? room.endReason;
  const mappedReason: GameEndResult['reason'] =
    endReason === 'gridFull' ||
    endReason === 'noPotentialSquares' ||
    endReason === 'targetScoreReached'
      ? endReason
      : undefined;

  return {
    config,
    grid: { nbRow: gs.gridSize, nbCol: gs.gridSize, cells: gs.cells },
    activePlayer: gs.activePlayer,
    movesCount: gs.movesCount,
    scores: gs.scores,
    completedSquares: gs.completedSquares,
    endResult: {
      isGameOver: room.status === 'finished' || gs.isGameOver,
      reason: mappedReason,
      winner: room.winner ?? gs.winner,
    },
  };
}
