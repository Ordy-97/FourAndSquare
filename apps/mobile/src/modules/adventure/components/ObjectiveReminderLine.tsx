import type { ReactNode } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { ObjectiveProgress } from './objective-progress/index.js';

export interface ObjectiveReminderLineProps {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly isTutorialActive?: boolean;
}

export function ObjectiveReminderLine(props: ObjectiveReminderLineProps): ReactNode {
  return (
    <ObjectiveProgress
      level={props.level}
      gameState={props.gameState}
      isGameOver={props.isGameOver}
      paused={props.paused}
    />
  );
}
