import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AppScreen } from '../../../shared/ui/index.js';
import { BoardCanvas, TurnTimer, useGameSession } from '../../board/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';

function PlayHeader({
  level,
  onBack,
  activePlayer,
}: {
  readonly level: AdventureLevel;
  readonly onBack: () => void;
  readonly activePlayer: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton onClick={onBack} size="small" aria-label={t('adventure.backToMap')}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            {t('adventure.levelTitle', { number: level.number })}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t(level.nameKey)}
          </Typography>
        </Box>
      </Box>
      <Chip
        size="small"
        color={level.config.only || activePlayer === 'player1' ? 'primary' : 'secondary'}
        label={level.config.only ? 'Solo' : activePlayer === 'player1' ? t('board.player1') : 'IA'}
      />
    </Box>
  );
}

function ActiveGameBoard({
  level,
  onBack,
}: {
  readonly level: AdventureLevel;
  readonly onBack: () => void;
}): ReactNode {
  const session = useGameSession(level.config, {
    vsAi: !level.config.only,
    controllers: {
      player1: 'human',
      player2: level.config.only ? 'human' : 'ai',
    },
  });

  const isChrono = level.config.mode === 'chronoTurn';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}>
      <PlayHeader level={level} onBack={onBack} activePlayer={session.state.activePlayer} />
      <TurnTimer
        activePlayer={session.state.activePlayer}
        turnDurationMs={10000}
        movesCount={session.state.movesCount}
        isChrono={isChrono}
        isGameOver={session.state.endResult.isGameOver}
      />
      <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
        <BoardCanvas
          state={session.state}
          onPlay={session.play}
          showAids={level.showAids}
          disabled={session.aiThinking || session.status !== 'playing'}
          isBonusTurn={session.isBonusTurn}
          lastAiMove={session.lastAiMove}
        />
      </Box>
    </Box>
  );
}

export function AdventurePlayScreen(): ReactNode {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [level, setLevel] = useState<AdventureLevel | null>(null);

  useEffect(() => {
    if (!levelId) return;
    void getLevelRepository()
      .getLevel(levelId)
      .then((lvl) => {
        setLevel(lvl);
      });
  }, [levelId]);

  const handleBack = () => {
    void navigate('/');
  };

  return (
    <AppScreen contentPadding={1}>
      {level ? <ActiveGameBoard level={level} onBack={handleBack} /> : null}
    </AppScreen>
  );
}
