import { useEffect, useState, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import { useNavigate, useParams } from 'react-router';
import { useMotifsStore } from '../../motifs/index.js';
import { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelRepository } from '../services/levelRepository.js';
import { ActiveGameBoardContainer, getBoardIllumination } from './ActiveGameBoardContainer.js';
import { ArenaUnlockDialog } from './ArenaUnlockDialog.js';
import { PlayResultDialog } from './PlayResultDialog.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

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
  pb: 'calc(var(--safe-area-bottom, 0px) + 8px)',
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

function usePlayScreenArenaHandlers(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  sequence: ReturnType<typeof useResultSequence>,
  onExit: () => void,
  onNavigateToArena: () => void,
) {
  const handleClose = () => {
    sequence.reset();
    loop.handleCloseArenaUnlock();
    onExit();
  };
  const handleDiscover = () => {
    sequence.reset();
    loop.handleCloseArenaUnlock();
    onNavigateToArena();
  };
  return { handleClose, handleDiscover };
}

function PlayScreenWithLevel({
  level,
  onExit,
  onNavigateToArena,
}: {
  readonly level: AdventureLevel;
  readonly onExit: () => void;
  readonly onNavigateToArena: () => void;
}): ReactNode {
  const loop = useAdventurePlayLoop(level);
  const sequence = useResultSequence();
  const illumination = getBoardIllumination(
    sequence.phase,
    loop.playResult,
    sequence.illuminateProgress,
  );
  const arena = usePlayScreenArenaHandlers(loop, sequence, onExit, onNavigateToArena);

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
        onClose={arena.handleClose}
        onDiscover={arena.handleDiscover}
      />
    </Container>
  );
}

export function AdventurePlayScreen(): ReactNode {
  useTrackScreen('adventure_play');
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [level, setLevel] = useState<AdventureLevel | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    void useMotifsStore.getState().load();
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
  return (
    <PlayScreenWithLevel
      key={level.id}
      level={level}
      onExit={() => void navigate('/')}
      onNavigateToArena={() => void navigate('/online?tab=arena')}
    />
  );
}
