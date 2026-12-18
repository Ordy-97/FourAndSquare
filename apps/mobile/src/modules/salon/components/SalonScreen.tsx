import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useRegisterBackHandler } from '../../../shared/navigation/index.js';
import { AppScreen } from '../../../shared/ui/index.js';
import { BoardCanvas, useEndGameIllumination, type BoardIllumination } from '../../board/index.js';
import { useSalonGame } from '../hooks/index.js';
import { useSalonMotifRecording } from '../hooks/useSalonMotifRecording.js';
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

function resolveSalonIlluminationParams(game: ReturnType<typeof useSalonGame>, isOver: boolean) {
  const { player1, player2 } = game.session.state.scores;
  const winner =
    player1 > player2 ? ('player1' as const) : player2 > player1 ? ('player2' as const) : null;
  const isVictory = game.config.matchType === 'ai' ? winner === 'player1' : winner !== null;
  return { isGameOver: isOver, winner, isVictory, resetKey: game.gameKey };
}

function SalonCanvasArea({
  game,
  disabled,
  illumination,
}: {
  readonly game: ReturnType<typeof useSalonGame>;
  readonly disabled: boolean;
  readonly illumination: BoardIllumination | null;
}): ReactNode {
  const { session, animations } = game;
  return (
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
        illumination={illumination}
      />
    </Box>
  );
}

function useSalonBackHandler(game: ReturnType<typeof useSalonGame>): void {
  useRegisterBackHandler('salon-play', () => {
    if (game.isDrawerOpen) {
      game.closeDrawer();
      return true;
    }
    if (game.isResetConfirmOpen) {
      game.cancelRestart();
      return true;
    }
    game.handleBackToSetup();
    return true;
  });
}

function SalonPlayView({ game }: { readonly game: ReturnType<typeof useSalonGame> }): ReactNode {
  const { session, config } = game;
  const isOver = session.state.endResult.isGameOver;
  useSalonMotifRecording(session, game.gameKey, isOver, config.matchType === 'ai');
  const { illumination, isModalReady } = useEndGameIllumination(
    resolveSalonIlluminationParams(game, isOver),
  );
  const disabled = session.aiThinking || session.status !== 'playing' || isOver;
  const turnMs = game.levelConfig.turnTimer ? game.levelConfig.turnTimer * 1000 : 10000;
  useSalonBackHandler(game);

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
      <SalonCanvasArea game={game} disabled={disabled} illumination={illumination} />
      <SalonOverlays game={game} isOver={isOver && isModalReady} />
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
