import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { GameState } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { PlayerScorePill } from '../../../shared/ui/index.js';
import { ONBOARDING_AVATAR_SEEDS } from '../config/index.js';

export interface TurnPillsBarProps {
  readonly state: GameState;
  readonly aiThinking: boolean;
  readonly isBonusTurn: boolean;
}

export function TurnPillsBar({ state, aiThinking, isBonusTurn }: TurnPillsBarProps): ReactNode {
  const { t } = useTranslation();
  const p1Active = state.activePlayer === 'player1';
  const p2Active = state.activePlayer === 'player2';

  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%', mb: 0.5 }}
      data-testid="turn-pills-bar"
    >
      <PlayerScorePill
        isP1={true}
        isHuman={true}
        name={t('adventure.play.turnPills.you')}
        score={state.scores.player1}
        isActive={p1Active}
        showReplay={p1Active && isBonusTurn}
        avatarSeed={ONBOARDING_AVATAR_SEEDS.player1}
        testIdPrefix="turn-pill"
        compact
      />
      <PlayerScorePill
        isP1={false}
        isHuman={false}
        name={t('adventure.play.turnPills.opponentRed')}
        score={state.scores.player2}
        isActive={p2Active}
        showReplay={false}
        avatarSeed={ONBOARDING_AVATAR_SEEDS.ai}
        statusText={aiThinking ? t('board.aiThinking') : null}
        testIdPrefix="turn-pill"
        compact
      />
    </Box>
  );
}
