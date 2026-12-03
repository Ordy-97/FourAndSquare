import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { AppScreen } from '../../../shared/ui/index.js';
import { BoardCanvas } from '../../board/index.js';
import { useSalonGame } from '../hooks/index.js';
import { SalonConfigDrawer } from './SalonConfigDrawer.js';
import { SalonGameOverDialog } from './SalonGameOverDialog.js';
import { SalonHeader } from './SalonHeader.js';
import { SalonResetConfirmDialog } from './SalonResetConfirmDialog.js';
import { SalonScoreHud } from './SalonScoreHud.js';
import { SalonSetupView } from './SalonSetupView.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

const screenBoxSx = {
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minHeight: 0,
  width: '100%',
  overflow: 'hidden',
} as const;

function SalonOverlays({
  game,
  isOver,
}: {
  readonly game: ReturnType<typeof useSalonGame>;
  readonly isOver: boolean;
}): ReactNode {
  return (
    <>
      <SalonConfigDrawer
        open={game.isDrawerOpen}
        config={game.config}
        onOpen={game.openDrawer}
        onClose={game.closeDrawer}
        onApply={game.handleApplyConfig}
      />
      <SalonResetConfirmDialog
        open={game.isResetConfirmOpen}
        onCancel={game.cancelRestart}
        onConfirm={game.handleRestart}
      />
      <SalonGameOverDialog
        open={isOver && !game.isGameOverDismissed}
        state={game.session.state}
        config={game.config}
        onReplay={game.handleRestart}
        onChangeRules={game.handleChangeRules}
      />
    </>
  );
}

function SalonPlayView({ game }: { readonly game: ReturnType<typeof useSalonGame> }): ReactNode {
  const { session, config, animations } = game;
  const isOver = session.state.endResult.isGameOver;
  const disabled = session.aiThinking || session.status !== 'playing' || isOver;
  const turnMs = game.levelConfig.turnTimer ? game.levelConfig.turnTimer * 1000 : 10000;

  return (
    <Box sx={screenBoxSx}>
      <SalonHeader
        config={config}
        onOpenDrawer={game.openDrawer}
        onRestart={game.requestRestart}
        onBackToSetup={game.handleBackToSetup}
      />
      <SalonScoreHud
        state={session.state}
        config={config}
        isBonusTurn={session.isBonusTurn}
        isChrono={game.isChrono}
        turnDurationMs={turnMs}
        aiThinking={session.aiThinking}
      />
      <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
        <BoardCanvas
          key={game.gameKey}
          state={session.state}
          onPlay={session.play}
          showAids={true}
          disabled={disabled}
          isBonusTurn={session.isBonusTurn}
          lastAiMove={session.lastAiMove}
          animations={animations}
        />
      </Box>
      <SalonOverlays game={game} isOver={isOver} />
    </Box>
  );
}

export function SalonScreen(): ReactNode {
  useTrackScreen('lounge');
  const game = useSalonGame();

  return (
    <AppScreen showStatusBar={false} contentPadding={0.5}>
      {game.view === 'setup' ? (
        <SalonSetupView config={game.config} onStartGame={game.handleStartGame} />
      ) : (
        <SalonPlayView game={game} />
      )}
    </AppScreen>
  );
}
