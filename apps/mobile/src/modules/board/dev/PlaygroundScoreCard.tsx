import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import { PlayerBadge } from './PlaygroundPlayerBadge.js';

type ChipColor = 'success' | 'error' | 'default';

function resolveGameOverChip(
  endResult: GameState['endResult'],
  vsAi: boolean | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
): { label: string; color: ChipColor } {
  if (!endResult.winner || endResult.winner === 'draw') {
    return { label: t('board.draw'), color: 'default' };
  }

  if (vsAi) {
    if (endResult.winner === 'player1') {
      return { label: t('board.victory'), color: 'success' };
    }
    return { label: t('board.defeat'), color: 'error' };
  }

  const player = endResult.winner === 'player1' ? t('board.player1') : t('board.player2');
  return { label: t('board.winner', { player }), color: 'success' };
}

function GameStatusChip({
  state,
  vsAi,
  aiThinking,
  isBonusTurn,
}: {
  readonly state: GameState;
  readonly vsAi?: boolean;
  readonly aiThinking?: boolean;
  readonly isBonusTurn?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const { activePlayer, endResult } = state;

  if (endResult.isGameOver) {
    const { label, color } = resolveGameOverChip(endResult, vsAi, t);
    return <Chip size="small" color={color} label={label} data-testid="game-over-chip" />;
  }

  if (aiThinking) {
    return (
      <Chip
        size="small"
        variant="outlined"
        color="secondary"
        label={t('board.aiThinking')}
        data-testid="ai-thinking-chip"
      />
    );
  }

  const player = activePlayer === 'player1' ? t('board.player1') : t('board.player2');
  const label = isBonusTurn ? t('board.turnReplays', { player }) : t('board.turn', { player });

  return <Chip size="small" variant="outlined" label={label} data-testid="turn-status-chip" />;
}

export interface PlaygroundScoreCardProps {
  readonly state: GameState;
  readonly vsAi?: boolean;
  readonly isBonusTurn?: boolean;
  readonly isChrono?: boolean;
  readonly aiThinking?: boolean;
  readonly turnDurationMs?: number;
}

export function PlaygroundScoreCard(props: PlaygroundScoreCardProps): ReactNode {
  const { state, vsAi, isBonusTurn, isChrono, aiThinking, turnDurationMs } = props;
  const { scores, activePlayer, endResult, movesCount } = state;

  return (
    <Paper
      elevation={1}
      sx={{ p: 1.5, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <PlayerBadge
        isP1={true}
        score={scores.player1}
        isActive={activePlayer === 'player1' && !endResult.isGameOver}
        isBonusTurn={activePlayer === 'player1' && isBonusTurn}
        isChrono={isChrono}
        turnDurationMs={turnDurationMs}
        movesCount={movesCount}
        isGameOver={endResult.isGameOver}
      />
      <Box sx={{ textAlign: 'center' }}>
        <GameStatusChip
          state={state}
          vsAi={vsAi}
          aiThinking={aiThinking}
          isBonusTurn={isBonusTurn}
        />
      </Box>
      <PlayerBadge
        isP1={false}
        score={scores.player2}
        isActive={activePlayer === 'player2' && !endResult.isGameOver}
        isBonusTurn={activePlayer === 'player2' && isBonusTurn}
        isAi={vsAi}
        isChrono={isChrono}
        turnDurationMs={turnDurationMs}
        movesCount={movesCount}
        isGameOver={endResult.isGameOver}
      />
    </Paper>
  );
}
