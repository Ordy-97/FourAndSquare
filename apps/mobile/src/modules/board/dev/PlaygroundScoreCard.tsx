import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';

function PlayerDotIcon({
  isP1,
  color,
}: {
  readonly isP1: boolean;
  readonly color: string;
}): ReactNode {
  return (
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
  );
}

function PlayerBadge({
  isP1,
  score,
  isActive,
}: {
  readonly isP1: boolean;
  readonly score: number;
  readonly isActive: boolean;
}): ReactNode {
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
      <PlayerDotIcon isP1={isP1} color={color} />
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.2 }}>
          {isP1 ? t('board.player1') : t('board.player2')} (
          {isP1 ? t('board.player1FullDot') : t('board.player2Ring')})
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {score} {score > 1 ? 'pts' : 'pt'}
        </Typography>
      </Box>
    </Box>
  );
}

export function PlaygroundScoreCard({ state }: { readonly state: GameState }): ReactNode {
  const { t } = useTranslation();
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
        {endResult.isGameOver ? (
          <Chip
            size="small"
            color="success"
            label={
              endResult.winner
                ? t('board.winner', {
                    player:
                      endResult.winner === 'player1' ? t('board.player1') : t('board.player2'),
                  })
                : t('board.draw')
            }
          />
        ) : (
          <Chip
            size="small"
            variant="outlined"
            label={t('board.turn', {
              player: activePlayer === 'player1' ? t('board.player1') : t('board.player2'),
            })}
          />
        )}
      </Box>
      <PlayerBadge
        isP1={false}
        score={scores.player2}
        isActive={activePlayer === 'player2' && !endResult.isGameOver}
      />
    </Paper>
  );
}
