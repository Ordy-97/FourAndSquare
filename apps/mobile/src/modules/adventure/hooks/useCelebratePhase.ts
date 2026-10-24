import { useEffect, useRef } from 'react';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext, SequenceEvent } from '../model/sequenceTypes.js';
import { interpolateCounter } from '../services/counterInterpolation.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

function playSound(
  name: 'combo' | 'win' | 'lose' | 'star' | 'victoryModal',
  rate: number = 1.0,
): void {
  if (!useSettingsStore.getState().soundEnabled) return;
  getBoardAudio().play(name, { rate });
}

function triggerLightVibration(): void {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  void capacitorHapticsPort.impact('light');
}

function scheduleStarsAndSounds(
  ctx: SequenceContext,
  dispatch: (e: SequenceEvent) => void,
  timers: number[],
): void {
  playSound('victoryModal');
  const starsToReveal = Math.max(1, Math.min(3, ctx.starsEarned));
  for (let i = 1; i <= starsToReveal; i += 1) {
    const delay =
      SEQUENCE_DURATIONS.starInitialDelayMs + (i - 1) * SEQUENCE_DURATIONS.starIntervalMs;
    timers.push(
      window.setTimeout(() => {
        getBoardAudio().stop?.('victoryModal');
        getBoardAudio().stop?.('star');
        dispatch({ type: 'STEP_STAR', starIndex: i });
        playSound('star', 1.0 + (i - 1) * 0.15);
      }, delay),
    );
  }
  const finishDelay =
    SEQUENCE_DURATIONS.starInitialDelayMs + starsToReveal * SEQUENCE_DURATIONS.starIntervalMs + 200;
  timers.push(
    window.setTimeout(() => {
      triggerLightVibration();
      dispatch({ type: 'FINISH_CELEBRATE' });
    }, finishDelay),
  );
}

function startCounterTicking(
  ctx: SequenceContext,
  dispatch: (e: SequenceEvent) => void,
): () => void {
  const countStart = Date.now();
  let frameId: number | null = null;
  const countTick = () => {
    const frac = Math.min(1, (Date.now() - countStart) / SEQUENCE_DURATIONS.xpCoinCountMs);
    const curXp = interpolateCounter(0, ctx.xpGained, frac);
    const curCoins = interpolateCounter(0, ctx.coinsGained, frac);
    dispatch({ type: 'PROGRESS_COUNTERS', xp: curXp, coins: curCoins });
    if (frac < 1) frameId = requestAnimationFrame(countTick);
  };
  frameId = requestAnimationFrame(countTick);
  return () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
  };
}

export function useCelebratePhase(): void {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    if (phase !== 'celebrate' || !context) return;

    if (!context.isVictory) {
      playSound('lose');
      dispatch({ type: 'FINISH_CELEBRATE' });
      return;
    }

    scheduleStarsAndSounds(context, dispatch, timersRef.current);
    const cancelTicking = startCounterTicking(context, dispatch);

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      cancelTicking();
      getBoardAudio().stop?.('victoryModal');
      getBoardAudio().stop?.('star');
    };
  }, [phase, context, dispatch]);
}
