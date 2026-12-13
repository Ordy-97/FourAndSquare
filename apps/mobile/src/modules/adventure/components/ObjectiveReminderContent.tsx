import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { describeObjectiveShort } from '../services/objectiveShort.js';
import { ObjectiveTimerCountdown } from './ObjectiveTimerCountdown.js';

export interface ObjectiveReminderContentProps {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
}

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

function hasGoldScoring(config: AdventureLevel['config']): boolean {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  return !isCapture && (config.modifiers ?? []).some((m) => m.type === 'gold');
}

function renderCoupsProgress(
  t: TranslateFn,
  p1: number,
  config: AdventureLevel['config'],
  moves: number,
): string {
  const rem = Math.max(0, (config.coups ?? 0) - moves);
  const movesText = t('adventure.reminder.movesRemaining', { count: rem });
  if (config.victoryCondition === 'maxSquares') {
    return t('adventure.reminder.moreSquaresWithMoves', { moves: movesText });
  }
  if (config.pointToHit) {
    return t('adventure.reminder.pointToHitWithMoves', {
      p1,
      total: config.totalPoint,
      moves: movesText,
    });
  }
  if (config.victoryCondition === 'noConcede' && config.totalPoint <= 0) {
    return `${describeObjectiveShort(config).text} · ${movesText}`;
  }
  const key = hasGoldScoring(config)
    ? 'adventure.reminder.goldPointsWithMoves'
    : 'adventure.reminder.squaresWithMoves';
  return t(key, {
    p1,
    total: config.totalPoint,
    moves: movesText,
  });
}

interface DefaultProgressProps {
  readonly t: TranslateFn;
  readonly p1: number;
  readonly p2: number;
  readonly config: AdventureLevel['config'];
  readonly moves: number;
}

function renderDefaultProgress(props: DefaultProgressProps): string {
  const { t, p1, p2, config, moves } = props;
  if (config.victoryCondition === 'maxSquares') {
    return moves > 0
      ? t('adventure.reminder.moreSquaresThanAiScore', { p1, p2 })
      : t('adventure.reminder.moreSquaresThanAi');
  }
  if (config.victoryCondition === 'noConcede') {
    return config.totalPoint > 0
      ? t('adventure.reminder.noConcedeScore', { p1, total: config.totalPoint })
      : describeObjectiveShort(config).text;
  }
  if (config.pointToHit) {
    return t('adventure.reminder.pointToHitSquares', { p1, total: config.totalPoint });
  }
  if (config.inactiveDots && config.inactiveDots.length > 0) {
    return t('adventure.reminder.obstaclesSquares', { p1, total: config.totalPoint });
  }
  if (config.totalPoint > 0) {
    const key = hasGoldScoring(config)
      ? 'adventure.reminder.goldPointsProgress'
      : 'adventure.reminder.squaresProgress';
    return t(key, { p1, total: config.totalPoint });
  }
  return describeObjectiveShort(config).text;
}

function getTargetGold(config: AdventureLevel['config']): number {
  if (config.objective?.type === 'capture') return config.objective.goldCount;
  return config.capture?.goldCount ?? 1;
}

function getCapturedCount(gameState: GameState, player: 'player1' | 'player2'): number {
  return gameState.capturedGold?.[player]?.length ?? 0;
}

function renderCaptureProgress(
  t: TranslateFn,
  config: AdventureLevel['config'],
  gameState: GameState,
): string {
  const total = getTargetGold(config);
  const p1Gold = getCapturedCount(gameState, 'player1');
  const p2Gold = getCapturedCount(gameState, 'player2');
  if (config.coups && config.coups > 0) {
    const rem = Math.max(0, config.coups - gameState.movesCount);
    const moves = t('adventure.reminder.movesRemaining', { count: rem });
    return t('adventure.reminder.captureWithMoves', { p1: p1Gold, total, moves });
  }
  return t('adventure.reminder.captureProgress', { p1: p1Gold, p2: p2Gold, total });
}

export function ObjectiveReminderContent({
  level,
  gameState,
  isGameOver,
  paused,
}: ObjectiveReminderContentProps): ReactNode {
  const { t } = useTranslation();
  const config = level.config;
  const isGold = hasGoldScoring(config);
  const p1 = isGold
    ? gameState.scores.player1
    : gameState.completedSquares.filter((s) => s.completedBy === 'player1').length;
  const p2 = gameState.completedSquares.filter((s) => s.completedBy === 'player2').length;

  if (config.objective?.type === 'capture' || config.capture !== undefined) {
    return renderCaptureProgress(t, config, gameState);
  }

  if (config.totalTime > 0) {
    const timedKey = isGold
      ? 'adventure.reminder.goldTimedPoints'
      : 'adventure.reminder.timedSquares';
    return (
      <>
        <span>{t(timedKey, { p1, total: config.totalPoint })}</span>
        <ObjectiveTimerCountdown
          totalTime={config.totalTime}
          isGameOver={isGameOver}
          paused={paused}
        />
      </>
    );
  }

  if (config.coups !== undefined && config.coups > 0) {
    return renderCoupsProgress(t, p1, config, gameState.movesCount);
  }

  return renderDefaultProgress({ t, p1, p2, config, moves: gameState.movesCount });
}
