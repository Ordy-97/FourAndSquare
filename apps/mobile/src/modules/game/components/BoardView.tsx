import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { useGameSession } from '../hooks/useGameSession.js';
import styles from './BoardView.module.scss';

export function BoardView(): ReactNode {
  const { t } = useTranslation();
  const activePlayer = useGameSession((state) => state.activePlayer);
  const resetGame = useGameSession((state) => state.resetGame);

  return (
    <Box className={styles.boardContainer}>
      <Box className={styles.scoreRow}>
        <Typography variant="body1">
          {t('app.currentTurn')}: {activePlayer}
        </Typography>
      </Box>
      <Button variant="contained" color="primary" startIcon={<PlayArrowIcon />} onClick={resetGame}>
        {t('app.newGame')}
      </Button>
    </Box>
  );
}
