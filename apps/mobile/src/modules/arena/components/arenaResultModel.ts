import type { ArenaEndReason, PlayerId } from '@fourandsquare/game-core';
import type { ArenaRoom } from '../model/index.js';

export const ARENA_END_REASON_KEY: Readonly<Record<ArenaEndReason, string>> = {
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
  return oppReady ? t('arena.rematchOpponentReady') : t('arena.rematchButton');
}

function resolveResultVisuals(isDraw: boolean, iWon: boolean) {
  if (isDraw)
    return {
      titleKey: 'arena.drawTitle',
      iconColor: 'primary' as const,
      payoutColor: 'text.primary',
      topColor: 'primary.main',
    };
  if (iWon)
    return {
      titleKey: 'arena.victoryTitle',
      iconColor: 'warning' as const,
      payoutColor: 'success.main',
      topColor: 'warning.main',
    };
  return {
    titleKey: 'arena.defeatTitle',
    iconColor: 'action' as const,
    payoutColor: 'error.main',
    topColor: 'error.main',
  };
}

export function buildOrderedScoreItems(room: ArenaRoom, myRole: PlayerId) {
  const p1 = {
    role: 'player1' as const,
    color: 'primary' as const,
    label: `${room.hostPseudo}: ${room.gameState.scores.player1}`,
  };
  const p2 = {
    role: 'player2' as const,
    color: 'secondary' as const,
    label: `${room.guestPseudo ?? '...'}: ${room.gameState.scores.player2}`,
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
    xpGain: mySet?.xpGain ?? 0,
    iReady,
    rematchLabel: resolveRematchLabel(iReady, oppReady, t),
    payoutText: resolvePayoutText(room, iWon, mySet?.coinsNet ?? room.stakeAmount, t),
    scoreItems: buildOrderedScoreItems(room, myRole),
  };
}
