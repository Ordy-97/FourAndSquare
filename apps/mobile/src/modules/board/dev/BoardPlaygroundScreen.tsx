import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { AppScreen } from '../../../shared/ui/index.js';
import { BoardCanvas } from '../components/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { PlaygroundControls } from './PlaygroundControls.js';
import { PlaygroundScoreCard } from './PlaygroundScoreCard.js';
import { usePlaygroundGame } from './usePlaygroundGame.js';

function DevStepInfo({ layout }: { readonly layout: BoardLayout | null }): ReactNode {
  const { t } = useTranslation();
  if (!layout || layout.cellSize <= 0) return null;

  const innerWidth = typeof window !== 'undefined' ? window.innerWidth : 0;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;

  return (
    <Typography
      variant="caption"
      sx={{
        color: 'text.secondary',
        textAlign: 'center',
        py: 0.5,
        display: 'block',
        fontWeight: 600,
      }}
    >
      {t('board.devStepInfo', {
        innerWidth,
        dpr: dpr.toFixed(dpr % 1 === 0 ? 0 : 2),
        step: layout.cellSize.toFixed(1),
      })}
    </Typography>
  );
}

export function BoardPlaygroundScreen(): ReactNode {
  const [layout, setLayout] = useState<BoardLayout | null>(null);
  const { size, showAids, gameState, setShowAids, handleSizeChange, handleReset, handlePlay } =
    usePlaygroundGame();

  return (
    <AppScreen contentPadding={1}>
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}>
        <PlaygroundControls
          size={size}
          showAids={showAids}
          onSizeChange={handleSizeChange}
          onToggleAids={setShowAids}
          onReset={handleReset}
        />
        <PlaygroundScoreCard state={gameState} />
        <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
          <BoardCanvas
            state={gameState}
            onPlay={handlePlay}
            showAids={showAids}
            onLayoutChange={setLayout}
          />
        </Box>
        <DevStepInfo layout={layout} />
      </Box>
    </AppScreen>
  );
}
