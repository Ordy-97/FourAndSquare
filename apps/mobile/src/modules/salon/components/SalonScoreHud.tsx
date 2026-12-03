import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import { PlayerScorePill } from '../../../shared/ui/index.js';
import { TurnTimer } from '../../board/index.js';
import type { SalonConfig } from '../model/index.js';

export interface SalonScoreHudProps {
  readonly state: GameState;
  readonly config: SalonConfig;
  readonly isBonusTurn: boolean;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
  readonly aiThinking?: boolean;
}

const bannerPaperSx = {
  p: 0.5,
  display: 'flex',
  gap: 0.75,
  alignItems: 'center',
  borderRadius: 9999,
  border: '1px solid rgba(255, 255, 255, 0.16)',
  bgcolor: 'rgba(15, 23, 42, 0.35)',
  backdropFilter: 'blur(10px)',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
} as const;

function ScoreHudPills({
  state,
  config,
  isBonusTurn,
  aiThinking,
}: {
  readonly state: GameState;
  readonly config: SalonConfig;
  readonly isBonusTurn: boolean;
  readonly aiThinking?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const isAi = config.matchType === 'ai';
  const p1Active = state.activePlayer === 'player1';
  const p2Active = state.activePlayer === 'player2';
  const p1Name = config.player1Name?.trim() || t('board.player1');
  const p2Name = isAi ? 'IA' : config.player2Name?.trim() || t('board.player2');

  return (
    <Paper elevation={0} sx={bannerPaperSx}>
      <PlayerScorePill
        isP1={true}
        isHuman={true}
        name={p1Name}
        score={state.scores.player1}
        isActive={p1Active}
        showReplay={p1Active && isBonusTurn}
      />
      <PlayerScorePill
        isP1={false}
        isHuman={!isAi}
        name={p2Name}
        score={state.scores.player2}
        isActive={p2Active}
        showReplay={p2Active && isBonusTurn}
        statusText={isAi && aiThinking ? t('board.aiThinking') : null}
      />
    </Paper>
  );
}

export function SalonScoreHud({
  state,
  config,
  isBonusTurn,
  isChrono,
  turnDurationMs,
  aiThinking,
}: SalonScoreHudProps): ReactNode {
  return (
    <Box sx={{ px: 1, pb: 0.5 }}>
      <ScoreHudPills
        state={state}
        config={config}
        isBonusTurn={isBonusTurn}
        aiThinking={aiThinking}
      />
      <TurnTimer
        activePlayer={state.activePlayer}
        turnDurationMs={turnDurationMs}
        movesCount={state.movesCount}
        isChrono={isChrono}
        isGameOver={state.endResult.isGameOver}
      />
    </Box>
  );
}
