import { useEffect, useState, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import { useNavigate, useParams } from 'react-router';
import { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { ActiveGameBoard } from './ActiveGameBoard.js';
import { ArenaUnlockDialog } from './ArenaUnlockDialog.js';
import { PlayResultDialog } from './PlayResultDialog.js';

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
  animation: 'playScreenFadeUp 320ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
  '@keyframes playScreenFadeUp': {
    '0%': { opacity: 0, transform: 'translateY(16px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

function getBoardIllumination(
  isIlluminating: boolean,
  playResult: ReturnType<typeof useAdventurePlayLoop>['playResult'],
  progress: number,
) {
  if (!isIlluminating || !playResult) return null;
  return {
    winner: playResult.isVictory ? ('player1' as const) : ('player2' as const),
    progress,
    isVictory: playResult.isVictory,
  };
}

function ActiveGameBoardContainer({
  loop,
  level,
  sequence,
  illumination,
}: {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly illumination: ReturnType<typeof getBoardIllumination>;
}): ReactNode {
  return (
    <ActiveGameBoard
      key={loop.attemptId}
      level={level}
      attemptId={loop.attemptId}
      attemptCount={loop.attemptCount}
      defenseMalus={loop.defenseMalus}
      adaptiveTuning={loop.adaptiveTuning}
      onGameOver={loop.handleGameOver}
      onBack={loop.requestBack}
      onAbandonConfirm={loop.confirmAbandon}
      showAbandonDialog={loop.showAbandonDialog}
      onCancelAbandon={loop.cancelAbandon}
      illumination={illumination}
      onTap={() => {
        if (sequence.isIlluminating) sequence.skip();
      }}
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
  const sequence = useResultSequence();
  const illumination = getBoardIllumination(
    sequence.isIlluminating,
    loop.playResult,
    sequence.illuminateProgress,
  );

  return (
    <Container maxWidth="xs" disableGutters sx={playContainerSx}>
      <ActiveGameBoardContainer
        loop={loop}
        level={level}
        sequence={sequence}
        illumination={illumination}
      />
      <PlayResultDialog loop={loop} level={level} sequence={sequence} onExit={onExit} />
      <ArenaUnlockDialog
        open={loop.showArenaUnlock && loop.isResultDismissed}
        onClose={() => {
          loop.handleCloseArenaUnlock();
          onExit();
        }}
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
