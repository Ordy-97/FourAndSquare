import type { GameState } from '@fourandsquare/game-core';
import type { SalonConfig } from '../model/index.js';

export interface SalonEndSummary {
  readonly title: string;
  readonly isVictory: boolean;
  readonly isDraw: boolean;
  readonly scoreP1: number;
  readonly scoreP2: number;
  readonly player1Name: string;
  readonly opponentName: string;
}

interface WinnerTitleParams {
  readonly winner: string | null | undefined;
  readonly isAi: boolean;
  readonly p1Name: string;
  readonly oppName: string;
}

function resolveWinnerTitle(
  params: WinnerTitleParams,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  const { winner, isAi, p1Name, oppName } = params;
  if (winner === 'player1') {
    return isAi ? t('lounge.winnerYou') : `${p1Name} gagne !`;
  }
  if (winner === 'player2') {
    return isAi ? t('lounge.winnerAi') : `${oppName} gagne !`;
  }
  return t('lounge.draw');
}

export function resolveSalonEndSummary(
  state: GameState,
  config: SalonConfig,
  t: (key: string, options?: Record<string, unknown>) => string,
): SalonEndSummary {
  const { endResult, scores } = state;
  const isAi = config.matchType === 'ai';
  const player1Name = config.player1Name?.trim() || t('board.player1');
  const opponentName = isAi ? 'IA' : config.player2Name?.trim() || t('board.player2');
  const isDraw = !endResult.winner || endResult.winner === 'draw';
  const isVictory = endResult.winner === 'player1';

  const title = resolveWinnerTitle(
    { winner: endResult.winner, isAi, p1Name: player1Name, oppName: opponentName },
    t,
  );

  return {
    title,
    isVictory,
    isDraw,
    scoreP1: scores.player1,
    scoreP2: scores.player2,
    player1Name,
    opponentName,
  };
}
