import { useEffect, useRef } from 'react';
import { getVisualAids, type GameState, type Point } from '@fourandsquare/game-core';
import {
  LEVEL1_STEP1_TOUR_ID,
  LEVEL1_STEP2_TOUR_ID,
  LEVEL1_STEP3_TOUR_ID,
  useProductTour,
} from '../../../shared/tour/index.js';
import { LEVEL1_AUTO_TOUR_ENABLED } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';

export interface UseAdventureTourParams {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly hintPoint?: Point | null;
  readonly isEntranceAnimating: boolean;
}

interface StepTriggerOptions {
  readonly condition: boolean;
  readonly isDone: boolean;
  readonly startTour: () => Promise<boolean>;
  readonly delayMs?: number;
}

function useStepTrigger({ condition, isDone, startTour, delayMs = 150 }: StepTriggerOptions): void {
  const triggeredRef = useRef(false);
  const startTourRef = useRef(startTour);
  startTourRef.current = startTour;

  useEffect(() => {
    if (!condition || isDone || triggeredRef.current) return;
    const timer = setTimeout(async () => {
      if (isDone || triggeredRef.current) return;
      const started = await startTourRef.current();
      if (started) {
        triggeredRef.current = true;
      }
    }, delayMs);
    return () => clearTimeout(timer);
  }, [condition, isDone, delayMs]);
}

function checkAids(level: AdventureLevel, gameState: GameState, isLevel1: boolean): boolean {
  if (!isLevel1 || !level.showAids || gameState.endResult.isGameOver) return false;
  return getVisualAids(gameState, 'player1').length > 0;
}

function shouldTriggerHint(
  isL1: boolean,
  isAnyActive: boolean,
  hasHint: boolean,
  isGameOver: boolean,
): boolean {
  return isL1 && !isAnyActive && hasHint && !isGameOver;
}

export function useAdventureTour(params: UseAdventureTourParams) {
  const { level, gameState, hintPoint, isEntranceAnimating } = params;
  const isL1 = level.number === 1;

  const reminderTour = useProductTour(LEVEL1_STEP1_TOUR_ID);
  const aidsTour = useProductTour(LEVEL1_STEP2_TOUR_ID);
  const hintTour = useProductTour(LEVEL1_STEP3_TOUR_ID);

  const isAnyActive = reminderTour.isActive || aidsTour.isActive || hintTour.isActive;
  const hasAids = checkAids(level, gameState, isL1);

  useStepTrigger({
    condition: LEVEL1_AUTO_TOUR_ENABLED && isL1 && !isEntranceAnimating && !isAnyActive,
    isDone: reminderTour.isCompleted,
    startTour: reminderTour.startTour,
    delayMs: 450,
  });

  useStepTrigger({
    condition: LEVEL1_AUTO_TOUR_ENABLED && isL1 && !isAnyActive && hasAids,
    isDone: aidsTour.isCompleted,
    startTour: aidsTour.startTour,
    delayMs: 150,
  });

  useStepTrigger({
    condition:
      LEVEL1_AUTO_TOUR_ENABLED &&
      shouldTriggerHint(isL1, isAnyActive, Boolean(hintPoint), gameState.endResult.isGameOver),
    isDone: hintTour.isCompleted,
    startTour: hintTour.startTour,
    delayMs: 150,
  });

  return {
    isTourActive: isAnyActive,
    startTour: reminderTour.startTour,
  };
}
