import { useEffect, useState, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import { useNavigate, useParams } from 'react-router';
import { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { ActiveGameBoard } from './ActiveGameBoard.js';
import { ArenaUnlockDialog } from './ArenaUnlockDialog.js';
import { ResultDialog } from './ResultDialog.js';

const playContainerSx = {
  flex: 1,
  minHeight: 0,
  width: '100%',
  maxWidth: { xs: '100%', sm: 440 },
  minWidth: 360,
  mx: 'auto',
  display: 'flex',
  flexDirection: 'column',
  p: 1,
  overflow: 'hidden',
} as const;

function extractResultStats(playResult: ReturnType<typeof useAdventurePlayLoop>['playResult']) {
  if (!playResult) {
    return {
      isVictory: false,
      starsEarned: 0,
      xpGained: 0,
      coinsGained: 0,
      defeatReason: undefined,
    };
  }
  return {
    isVictory: playResult.isVictory,
    starsEarned: playResult.starsEarned,
    xpGained: playResult.xpGained,
    coinsGained: playResult.coinsGained,
    defeatReason: playResult.defeatReason,
  };
}

function PlayResultDialog({
  loop,
  level,
  onExit,
}: {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly onExit: () => void;
}): ReactNode {
  const navigate = useNavigate();
  const stats = extractResultStats(loop.playResult);
  const handleContinue = () => {
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };
  const handleNext = () => {
    if (loop.nextLevel) void navigate(`/adventure/play/${loop.nextLevel.id}`);
  };

  return (
    <ResultDialog
      open={Boolean(loop.playResult) && !loop.isResultDismissed}
      {...stats}
      consumesLife={level.consumesLife}
      isTutorial={!level.consumesLife}
      hasNextLevel={Boolean(loop.nextLevel)}
      onContinue={handleContinue}
      onReplay={loop.handleReplay}
      onNextLevel={handleNext}
    />
  );
}

function PlayScreenWithLevel({
  level,
  onExit,
}: {
  readonly level: AdventureLevel;
  readonly onExit: () => void;
}): ReactNode {
  const loop = useAdventurePlayLoop(level);

  const handleArenaUnlockClose = () => {
    loop.handleCloseArenaUnlock();
    onExit();
  };

  return (
    <Container maxWidth="xs" disableGutters sx={playContainerSx}>
      <ActiveGameBoard
        key={loop.attemptId}
        level={level}
        attemptId={loop.attemptId}
        attemptCount={loop.attemptCount}
        defenseMalus={loop.defenseMalus}
        onGameOver={loop.handleGameOver}
        onBack={loop.requestBack}
        onAbandonConfirm={loop.confirmAbandon}
        showAbandonDialog={loop.showAbandonDialog}
        onCancelAbandon={loop.cancelAbandon}
      />
      <PlayResultDialog loop={loop} level={level} onExit={onExit} />
      <ArenaUnlockDialog
        open={loop.showArenaUnlock && loop.isResultDismissed}
        onClose={handleArenaUnlockClose}
      />
    </Container>
  );
}

export function AdventurePlayScreen(): ReactNode {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [level, setLevel] = useState<AdventureLevel | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!levelId) return;
    void getLevelRepository()
      .getLevel(levelId)
      .then((lvl) => setLevel(lvl));
  }, [levelId]);

  if (!level)
    return (
      <Container maxWidth="xs" disableGutters sx={playContainerSx}>
        {null}
      </Container>
    );
  return <PlayScreenWithLevel key={level.id} level={level} onExit={() => void navigate('/')} />;
}
