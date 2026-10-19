import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ActivePlayerTimerSeconds } from '../components/TurnTimer.js';

export interface PlayerBadgeProps {
  readonly isP1: boolean;
  readonly score: number;
  readonly isActive: boolean;
  readonly isBonusTurn?: boolean;
  readonly isAi?: boolean;
  readonly isChrono?: boolean;
  readonly turnDurationMs?: number;
  readonly movesCount: number;
  readonly isGameOver: boolean;
}

function PlayerDot({ color }: { readonly color: string }): ReactNode {
  return (
    <Box
      sx={{
        width: 14,
        height: 14,
        borderRadius: '50%',
        bgcolor: color,
      }}
    />
  );
}

function PlayerTitle({
  isP1,
  isAi,
  showReplay,
}: {
  readonly isP1: boolean;
  readonly isAi?: boolean;
  readonly showReplay: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const name = isP1 ? t('board.player1') : isAi ? 'IA' : t('board.player2');
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Typography variant="caption" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
        {name}
      </Typography>
      {showReplay && (
        <Chip
          size="small"
          color={isP1 ? 'primary' : 'secondary'}
          label={t('board.replayPill')}
          data-testid="replay-pill"
          sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
        />
      )}
    </Box>
  );
}

function PlayerScoreText(props: PlayerBadgeProps): ReactNode {
  const {
    isP1,
    score,
    isActive,
    isChrono = false,
    turnDurationMs = 10000,
    movesCount,
    isGameOver,
  } = props;
  const unit = score > 1 ? 'pts' : 'pt';
  const player = isP1 ? 'player1' : 'player2';

  return (
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {score} {unit}
      {isChrono && (
        <ActivePlayerTimerSeconds
          player={player}
          activePlayer={player}
          turnDurationMs={turnDurationMs}
          movesCount={movesCount}
          isChrono={isChrono && isActive}
          isGameOver={isGameOver}
        />
      )}
    </Typography>
  );
}

export function PlayerBadge(props: PlayerBadgeProps): ReactNode {
  const { isP1, isActive, isBonusTurn, isAi } = props;
  const color = isP1 ? 'primary.main' : 'secondary.main';
  const showReplay = isActive && Boolean(isBonusTurn) && !isAi;

  return (
    <Box
      data-testid={isP1 ? 'player1-card' : 'player2-card'}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 0.5,
        borderRadius: 2,
        bgcolor: isActive ? 'action.hover' : 'transparent',
        border: '1px solid',
        borderColor: isActive ? color : 'divider',
      }}
    >
      <PlayerDot color={color} />
      <Box>
        <PlayerTitle isP1={isP1} isAi={isAi} showReplay={showReplay} />
        <PlayerScoreText {...props} />
      </Box>
    </Box>
  );
}
