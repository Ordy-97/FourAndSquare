import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import { TurnTimer } from '../../board/index.js';
import type { SalonConfig } from '../model/index.js';

export interface SalonScoreHudProps {
  readonly state: GameState;
  readonly config: SalonConfig;
  readonly isBonusTurn: boolean;
  readonly isChrono: boolean;
  readonly turnDurationMs: number;
}

function getPillSx(isActive: boolean, isP1: boolean) {
  return {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    px: 1.5,
    py: 0.5,
    borderRadius: 2,
    bgcolor: isActive ? (isP1 ? 'primary.main' : 'secondary.main') : 'action.hover',
    color: isActive ? '#fff' : 'text.primary',
    transition: 'all 200ms ease',
  };
}

function getChipSx(isActive: boolean) {
  return {
    height: 18,
    fontSize: '0.65rem',
    fontWeight: 800,
    bgcolor: isActive ? 'rgba(255, 255, 255, 0.22)' : 'action.selected',
    color: isActive ? '#ffffff' : 'text.primary',
    border: isActive ? '1px solid rgba(255, 255, 255, 0.35)' : undefined,
  };
}

interface PlayerScorePillProps {
  readonly isP1: boolean;
  readonly name: string;
  readonly score: number;
  readonly isActive: boolean;
  readonly showReplay: boolean;
}

function PlayerScorePill({
  isP1,
  name,
  score,
  isActive,
  showReplay,
}: PlayerScorePillProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={getPillSx(isActive, isP1)}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Typography
          variant="body2"
          sx={{ fontWeight: 700 }}
          data-testid={`salon-hud-${isP1 ? 'p1' : 'p2'}-name`}
        >
          {name}
        </Typography>
        {showReplay && <Chip size="small" label={t('board.replayPill')} sx={getChipSx(isActive)} />}
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>
        {score}
      </Typography>
    </Box>
  );
}

const paperHudSx = {
  p: 0.5,
  display: 'flex',
  gap: 1,
  alignItems: 'center',
  borderRadius: 2.5,
  border: '1px solid',
  borderColor: 'divider',
} as const;

function ScoreHudPills({
  state,
  config,
  isBonusTurn,
}: {
  readonly state: GameState;
  readonly config: SalonConfig;
  readonly isBonusTurn: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const isAi = config.matchType === 'ai';
  const p1Active = state.activePlayer === 'player1';
  const p2Active = state.activePlayer === 'player2';
  const p1Name = config.player1Name?.trim() || t('board.player1');
  const p2Name = isAi ? 'IA' : config.player2Name?.trim() || t('board.player2');

  return (
    <Paper elevation={0} sx={paperHudSx}>
      <PlayerScorePill
        isP1={true}
        name={p1Name}
        score={state.scores.player1}
        isActive={p1Active}
        showReplay={p1Active && isBonusTurn}
      />
      <PlayerScorePill
        isP1={false}
        name={p2Name}
        score={state.scores.player2}
        isActive={p2Active}
        showReplay={p2Active && isBonusTurn}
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
}: SalonScoreHudProps): ReactNode {
  return (
    <Box sx={{ px: 1, pb: 0.5 }}>
      <ScoreHudPills state={state} config={config} isBonusTurn={isBonusTurn} />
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
