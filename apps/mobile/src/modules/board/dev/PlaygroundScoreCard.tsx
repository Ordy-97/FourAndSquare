import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';

function AiDots(): ReactNode {
  return (
    <Box component="span" sx={{ display: 'inline-flex', gap: 0.3, ml: 0.5 }}>
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          component="span"
          sx={{
            width: 3,
            height: 3,
            borderRadius: '50%',
            bgcolor: 'secondary.main',
            display: 'inline-block',
          }}
        />
      ))}
    </Box>
  );
}

interface PlayerBadgeProps {
  readonly isP1: boolean;
  readonly score: number;
  readonly isActive: boolean;
  readonly isAi?: boolean;
  readonly aiThinking?: boolean;
}

function PlayerBadge(props: PlayerBadgeProps): ReactNode {
  const { isP1, score, isActive, isAi, aiThinking } = props;
  const { t } = useTranslation();
  const color = isP1 ? 'primary.main' : 'secondary.main';

  return (
    <Box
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
      <Box
        sx={{
          width: 14,
          height: 14,
          borderRadius: '50%',
          bgcolor: isP1 ? color : 'transparent',
          border: isP1 ? 'none' : '3px solid',
          borderColor: color,
        }}
      />
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.2 }}>
          {isP1 ? t('board.player1') : isAi ? 'IA' : t('board.player2')}
          {aiThinking && <AiDots />}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {score} {score > 1 ? 'pts' : 'pt'}
        </Typography>
      </Box>
    </Box>
  );
}

function GameStatusChip({
  state,
  remainingMs,
}: {
  readonly state: GameState;
  readonly remainingMs?: number | null;
}): ReactNode {
  const { t } = useTranslation();
  const { activePlayer, endResult } = state;

  if (endResult.isGameOver) {
    const label = endResult.winner
      ? t('board.winner', {
          player: endResult.winner === 'player1' ? t('board.player1') : t('board.player2'),
        })
      : t('board.draw');
    return <Chip size="small" color="success" label={label} />;
  }

  const seconds =
    remainingMs !== null && remainingMs !== undefined ? ` (${Math.ceil(remainingMs / 1000)}s)` : '';
  const player = activePlayer === 'player1' ? t('board.player1') : t('board.player2');
  return (
    <Chip size="small" variant="outlined" label={`${t('board.turn', { player })}${seconds}`} />
  );
}

export interface PlaygroundScoreCardProps {
  readonly state: GameState;
  readonly vsAi?: boolean;
  readonly aiThinking?: boolean;
  readonly remainingMs?: number | null;
}

export function PlaygroundScoreCard(props: PlaygroundScoreCardProps): ReactNode {
  const { state, vsAi, aiThinking, remainingMs } = props;
  const { scores, activePlayer, endResult } = state;

  return (
    <Paper
      elevation={1}
      sx={{ p: 1.5, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <PlayerBadge
        isP1={true}
        score={scores.player1}
        isActive={activePlayer === 'player1' && !endResult.isGameOver}
      />
      <Box sx={{ textAlign: 'center' }}>
        <GameStatusChip state={state} remainingMs={remainingMs} />
      </Box>
      <PlayerBadge
        isP1={false}
        score={scores.player2}
        isActive={activePlayer === 'player2' && !endResult.isGameOver}
        isAi={vsAi}
        aiThinking={aiThinking}
      />
    </Paper>
  );
}
