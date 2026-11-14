import type { ReactNode } from 'react';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';
import { VictoryModal } from './VictoryModal/index.js';
import { DefeatModal } from './DefeatModal/index.js';

export interface ResultDialogProps {
  readonly open: boolean;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly xpGained: number;
  readonly coinsGained: number;
  readonly defeatReason?: AdventureDefeatReason;
  readonly consumesLife: boolean;
  readonly isTutorial?: boolean;
  readonly hasNextLevel?: boolean;
  readonly isLastLevel?: boolean;
  readonly nextLevelId?: string | null;
  readonly animatedStars?: number;
  readonly animatedXp?: number;
  readonly animatedCoins?: number;
  readonly winStreak?: number;
  readonly onSkip?: () => void;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
  readonly onViewProgress?: () => void;
  readonly onBackToMap?: () => void;
  readonly onClose?: () => void;
}

function getDisplayValues(props: ResultDialogProps) {
  return {
    stars: props.animatedStars ?? props.starsEarned,
    xp: props.animatedXp ?? props.xpGained,
    coins: props.animatedCoins ?? props.coinsGained,
  };
}

export function ResultDialog(props: ResultDialogProps): ReactNode {
  const { isVictory } = props;
  const { stars, xp, coins } = getDisplayValues(props);
  const handleClose = props.onClose ?? props.onContinue;

  if (isVictory) {
    return (
      <VictoryModal
        open={props.open}
        onClose={handleClose}
        onNextLevel={props.onNextLevel ?? props.onContinue}
        onContinue={props.onContinue}
        onReplay={props.onReplay}
        onSkip={props.onSkip}
        onViewProgress={props.onViewProgress}
        isLastLevel={props.isLastLevel}
        stars={stars}
        streak={props.winStreak}
        xpGained={xp}
        coinsGained={coins}
        hasNextLevel={props.hasNextLevel}
        nextLevelId={props.nextLevelId}
      />
    );
  }

  return (
    <DefeatModal
      open={props.open}
      onClose={handleClose}
      onRetry={props.onReplay}
      onBackToMap={props.onBackToMap ?? props.onContinue}
      onContinue={props.onContinue}
      onSkip={props.onSkip}
      reason={props.defeatReason}
      consumesLife={props.consumesLife}
      isTutorial={props.isTutorial}
    />
  );
}
