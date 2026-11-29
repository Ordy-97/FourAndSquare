import type { ArenaEndReason, PlayerId } from '@fourandsquare/game-core';
import type { GameModalVariant } from '@fourandsquare/ui';
import type { ArenaRoom } from '../model/index.js';
import type { ArenaButtonTone } from './arenaButtonSx.js';

export const ARENA_END_REASON_KEY: Readonly<Record<ArenaEndReason, string>> = {
  gridFull: 'arena.reasonGridFull',
  noPotentialSquares: 'arena.reasonNoPotential',
  targetScoreReached: 'arena.reasonTargetReached',
  forfeitTimeout: 'arena.reasonForfeitTimeout',
  forfeitDisconnect: 'arena.reasonForfeitDisconnect',
  abandon: 'arena.reasonAbandon',
};

export interface ArenaResultScoreSlot {
  readonly role: PlayerId;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly score: number;
  readonly color: 'primary' | 'secondary';
  readonly isWinner: boolean;
  readonly isMe: boolean;
}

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
  return oppReady ? t('arena.rematchOpponentReady') : t('arena.rematchButton');
}

function resolveResultVisuals(
  isDraw: boolean,
  iWon: boolean,
): {
  readonly titleKey: string;
  readonly subtitleKey: string;
  readonly modalVariant: GameModalVariant;
  readonly rematchTone: ArenaButtonTone;
  readonly payoutColor: string;
} {
  if (isDraw)
    return {
      titleKey: 'arena.drawTitle',
      subtitleKey: 'arena.resultDrawSubtitle',
      modalVariant: 'default',
      rematchTone: 'primary',
      payoutColor: 'text.primary',
    };
  if (iWon)
    return {
      titleKey: 'arena.victoryTitle',
      subtitleKey: 'arena.resultVictorySubtitle',
      modalVariant: 'victory',
      rematchTone: 'gold',
      payoutColor: 'success.main',
    };
  return {
    titleKey: 'arena.defeatTitle',
    subtitleKey: 'arena.resultDefeatSubtitle',
    modalVariant: 'defeat',
    rematchTone: 'primary',
    payoutColor: 'error.main',
  };
}

export function buildOrderedScoreItems(
  room: ArenaRoom,
  myRole: PlayerId,
): readonly ArenaResultScoreSlot[] {
  const p1: ArenaResultScoreSlot = {
    role: 'player1',
    pseudo: room.hostPseudo,
    avatarSeed: room.hostAvatar,
    score: room.gameState.scores.player1,
    color: 'primary',
    isWinner: room.winner === 'player1',
    isMe: myRole === 'player1',
  };
  const p2: ArenaResultScoreSlot = {
    role: 'player2',
    pseudo: room.guestPseudo ?? '...',
    avatarSeed: room.guestAvatar ?? 'cobalt',
    score: room.gameState.scores.player2,
    color: 'secondary',
    isWinner: room.winner === 'player2',
    isMe: myRole === 'player2',
  };
  return myRole === 'player2' ? [p2, p1] : [p1, p2];
}

export function computeArenaResultView(
  room: ArenaRoom,
  myRole: PlayerId,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const isDraw = room.winner === 'draw';
  const iWon = room.winner === myRole;
  const mySet = room.settlement
    ? myRole === 'player1'
      ? room.settlement.player1
      : room.settlement.player2
    : null;
  const iReady = myRole === 'player1' ? room.rematchHostReady : room.rematchGuestReady;
  const oppReady = myRole === 'player1' ? room.rematchGuestReady : room.rematchHostReady;
  return {
    ...resolveResultVisuals(isDraw, iWon),
    iWon,
    isDraw,
    xpGain: mySet?.xpGain ?? 0,
    iReady,
    rematchLabel: resolveRematchLabel(iReady, oppReady, t),
    payoutText: resolvePayoutText(room, iWon, mySet?.coinsNet ?? room.stakeAmount, t),
    scoreItems: buildOrderedScoreItems(room, myRole),
  };
}
