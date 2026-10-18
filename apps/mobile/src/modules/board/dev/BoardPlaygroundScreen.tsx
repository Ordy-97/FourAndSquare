import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { AppScreen } from '../../../shared/ui/index.js';
import { BoardCanvas, BonusTurnBanner } from '../components/index.js';
import { setDebugSource } from '../debug/index.js';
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

function PlaygroundHeader({
  game,
}: {
  readonly game: ReturnType<typeof usePlaygroundGame>;
}): ReactNode {
  return (
    <>
      <PlaygroundControls
        size={game.size}
        vsAi={game.vsAi}
        aiLevel={game.aiLevel}
        showAids={game.showAids}
        isChrono={game.isChrono}
        isFat={game.isFat}
        soundEnabled={game.soundEnabled}
        hapticsEnabled={game.hapticsEnabled}
        onSizeChange={game.setSize}
        onToggleVsAi={game.setVsAi}
        onAiLevelChange={game.setAiLevel}
        onToggleAids={game.setShowAids}
        onToggleChrono={game.setIsChrono}
        onToggleFat={game.setIsFat}
        onToggleSound={game.toggleSound}
        onToggleHaptics={game.toggleHaptics}
        onReset={game.handleReset}
      />
      <PlaygroundScoreCard
        state={game.session.state}
        vsAi={game.vsAi}
        aiThinking={game.session.aiThinking}
        remainingMs={game.session.remainingMs}
      />
    </>
  );
}

export function BoardPlaygroundScreen(): ReactNode {
  const [layout, setLayout] = useState<BoardLayout | null>(null);
  const game = usePlaygroundGame();
  const { session, showBanner, animations } = game;

  useEffect(() => {
    setDebugSource({
      getBoardState: () => session.state,
      getLayout: () => layout,
      getCanvasElement: () => document.querySelector<HTMLCanvasElement>('canvas'),
    });
  }, [session.state, layout]);

  return (
    <AppScreen contentPadding={1}>
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}>
        <PlaygroundHeader game={game} />
        <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
          <BoardCanvas
            state={session.state}
            onPlay={session.play}
            showAids={game.showAids}
            onLayoutChange={setLayout}
            animations={animations}
            disabled={session.aiThinking || session.status !== 'playing'}
            banner={<BonusTurnBanner show={showBanner} />}
          />
        </Box>
        <DevStepInfo layout={layout} />
      </Box>
    </AppScreen>
  );
}
