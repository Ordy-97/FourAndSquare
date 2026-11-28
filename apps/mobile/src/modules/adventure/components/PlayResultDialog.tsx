import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { BonusId } from '@fourandsquare/game-core';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { getBoardAudio } from '../../board/index.js';
import { useEconomy } from '../../economy/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { ResultDialog } from './ResultDialog.js';

interface PlayResultDialogProps {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly onExit: () => void;
}

function extractResultStats(playResult: ReturnType<typeof useAdventurePlayLoop>['playResult']) {
  return playResult
    ? {
        isVictory: playResult.isVictory,
        starsEarned: playResult.starsEarned,
        xpGained: playResult.xpGained,
        coinsGained: playResult.coinsGained,
        defeatReason: playResult.defeatReason,
      }
    : { isVictory: false, starsEarned: 0, xpGained: 0, coinsGained: 0, defeatReason: undefined };
}

const NON_DIALOG_PHASES = new Set(['illuminate', 'idle', 'flight', 'pawn', 'objective', 'done']);

function shouldShowDialog(playResult: unknown, isDismissed: boolean, phase: string): boolean {
  return Boolean(playResult) && !isDismissed && !NON_DIALOG_PHASES.has(phase);
}

function resolveBonusesOffered(level: AdventureLevel) {
  const gifted = level.config.bonusPolicy?.gifted;
  if (!gifted) return undefined;
  return Object.entries(gifted)
    .filter(([, count]) => (count ?? 0) > 0)
    .map(([id, count]) => ({ id: id as BonusId, count: count as number }));
}

function usePlayResultDialogHandlers(
  loop: ReturnType<typeof useAdventurePlayLoop>,
  sequence: ReturnType<typeof useResultSequence>,
  onExit: () => void,
) {
  const handleNext = () => {
    sequence.handleContinue();
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };

  const handleReplay = () => {
    sequence.reset();
    loop.handleReplay();
  };

  const handleClose = () => {
    sequence.reset();
    if (loop.showArenaUnlock) loop.dismissResultDialog();
    else onExit();
  };
  const handleBackToMap = handleClose;

  useEffect(() => {
    const isPostResultPhase =
      sequence.phase === 'flight' ||
      sequence.phase === 'pawn' ||
      sequence.phase === 'objective' ||
      sequence.phase === 'done';
    if (isPostResultPhase && loop.playResult) {
      if (loop.showArenaUnlock) {
        loop.dismissResultDialog();
      } else if (!loop.isResultDismissed) {
        onExit();
      }
    }
  }, [sequence.phase, loop.playResult, loop.showArenaUnlock, loop.isResultDismissed, loop, onExit]);

  return { handleContinue: handleNext, handleReplay, handleNext, handleClose, handleBackToMap };
}

function useDefeatAudioEffect(isDialogOpen: boolean, isVictory: boolean): void {
  useEffect(() => {
    if (isDialogOpen && !isVictory && useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('lose');
    }
  }, [isDialogOpen, isVictory]);
}

function buildResultDialogProps(
  props: PlayResultDialogProps,
  handlers: ReturnType<typeof usePlayResultDialogHandlers>,
  onOpenShop: () => void,
  isShopUnlocked: boolean,
) {
  const { loop, level, sequence } = props;
  const stats = extractResultStats(loop.playResult);
  const nextLevelId =
    loop.nextLevel?.id ?? (level.number < 72 ? `level-${level.number + 1}` : null);
  const isLastLevel = Boolean(level.number >= 72 || !loop.nextLevel);
  return {
    levelId: level.id,
    ...stats,
    bonusesOffered: resolveBonusesOffered(level),
    animatedStars: sequence.displayedStars,
    animatedXp: sequence.displayedXp,
    animatedCoins: sequence.displayedCoins,
    winStreak: sequence.displayedWinStreak,
    onSkip: sequence.skip,
    consumesLife: level.consumesLife,
    isTutorial: !level.consumesLife,
    hasNextLevel: Boolean(loop.nextLevel ?? level.number < 72),
    isLastLevel,
    nextLevelId,
    isShopUnlocked,
    onOpenShop,
    onContinue: handlers.handleContinue,
    onReplay: handlers.handleReplay,
    onNextLevel: handlers.handleNext,
    onBackToMap: handlers.handleBackToMap,
    onViewProgress: handlers.handleClose,
    onClose: handlers.handleClose,
  };
}

export function PlayResultDialog(props: PlayResultDialogProps): ReactNode {
  const navigate = useNavigate();
  const { isShopUnlocked } = useEconomy();
  const isDialogOpen = shouldShowDialog(
    props.loop.playResult,
    props.loop.isResultDismissed,
    props.sequence.phase,
  );
  const handlers = usePlayResultDialogHandlers(props.loop, props.sequence, props.onExit);
  useDefeatAudioEffect(isDialogOpen, Boolean(props.loop.playResult?.isVictory));
  const handleOpenShop = () => {
    props.sequence.reset();
    void navigate('/shop');
  };
  const dialogProps = buildResultDialogProps(props, handlers, handleOpenShop, isShopUnlocked);

  return <ResultDialog open={isDialogOpen} {...dialogProps} />;
}
