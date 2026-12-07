import { useEffect, useRef } from 'react';
import type { GameState } from '@fourandsquare/game-core';
import { i18n } from '../../../shared/i18n/index.js';
import type { BoardAnimation } from '../../board/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel } from '../model/types.js';
import type { ApplyLevelResultOutput } from '../services/applyLevelResult.js';
import {
  resolveVictoryAnchorPoint,
  resolveVictoryGridLabel,
} from '../services/resolveVictoryGridLabel.js';

export function useVictoryGridReaction(params: {
  readonly attemptId?: string;
  readonly sequencePhase?: SequencePhase;
  readonly playResult?: ApplyLevelResultOutput | null;
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly addAnimation: (anim: BoardAnimation) => void;
}): void {
  const firedKeyRef = useRef<string | null>(null);
  const { attemptId, sequencePhase, playResult, level, gameState, addAnimation } = params;

  useEffect(() => {
    if (sequencePhase !== 'illuminate' || !playResult?.isVictory) return;
    const key = `${attemptId ?? 'default'}:${level.id}`;
    if (firedKeyRef.current === key) return;
    firedKeyRef.current = key;

    const msg = resolveVictoryGridLabel(level, gameState);
    const text = msg.params ? i18n.t(msg.key, msg.params) : i18n.t(msg.key);
    addAnimation({
      type: 'reaction_label',
      point: resolveVictoryAnchorPoint(gameState),
      text,
      kind: 'victory_objective',
      tone: 'primary',
      startMs: Date.now(),
      durationMs: SEQUENCE_DURATIONS.victoryIlluminateMs,
    });
  }, [attemptId, sequencePhase, playResult, level, gameState, addAnimation]);
}
