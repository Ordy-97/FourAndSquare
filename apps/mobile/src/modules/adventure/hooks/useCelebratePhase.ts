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
  rate = 1.0,
  onEnd?: () => void,
): void {
  if (!useSettingsStore.getState().soundEnabled) return;
  getBoardAudio().play(name, { rate, onEnd });
}

function triggerLightVibration(): void {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  void capacitorHapticsPort.impact('light');
}

function stopCelebrateAudio(): void {
  const audio = getBoardAudio();
  audio.stop?.('win');
  audio.stop?.('star');
  audio.stop?.('victoryModal');
}

function scheduleStarBeats(
  ctx: SequenceContext,
  dispatch: (e: SequenceEvent) => void,
  timers: number[],
): void {
  getBoardAudio().stop?.('victoryModal');
  const starsToReveal = Math.max(1, Math.min(3, ctx.starsEarned));
  for (let i = 1; i <= starsToReveal; i += 1) {
    const delay = (i - 1) * SEQUENCE_DURATIONS.starIntervalMs;
    timers.push(
      window.setTimeout(() => {
        getBoardAudio().stop?.('star');
        dispatch({ type: 'STEP_STAR', starIndex: i });
        playSound('star', 1.0 + (i - 1) * 0.15);
      }, delay),
    );
  }
  const finishDelay = (starsToReveal - 1) * SEQUENCE_DURATIONS.starIntervalMs + 180;
  timers.push(
    window.setTimeout(() => {
      triggerLightVibration();
      dispatch({ type: 'FINISH_CELEBRATE' });
    }, finishDelay),
  );
}

function scheduleVictoryThenStars(
  ctx: SequenceContext,
  dispatch: (e: SequenceEvent) => void,
  timers: number[],
): () => void {
  stopCelebrateAudio();
  let cancelled = false;
  let starsStarted = false;
  let fallbackTimer = 0;

  const startStars = () => {
    if (cancelled || starsStarted) return;
    starsStarted = true;
    window.clearTimeout(fallbackTimer);
    scheduleStarBeats(ctx, dispatch, timers);
  };

  const soundOn = useSettingsStore.getState().soundEnabled;
  const fallbackMs = soundOn
    ? SEQUENCE_DURATIONS.victoryModalFallbackMs
    : SEQUENCE_DURATIONS.starInitialDelayMutedMs;
  fallbackTimer = window.setTimeout(startStars, fallbackMs);
  timers.push(fallbackTimer);
  if (soundOn) playSound('victoryModal', 1.0, startStars);

  return () => {
    cancelled = true;
    window.clearTimeout(fallbackTimer);
  };
}

function startCounterTicking(
  ctx: SequenceContext,
  dispatch: (e: SequenceEvent) => void,
): () => void {
  const countStart = Date.now();
  let frameId: number | null = null;
  const countTick = () => {
    const frac = Math.min(1, (Date.now() - countStart) / SEQUENCE_DURATIONS.xpCoinCountMs);
    dispatch({
      type: 'PROGRESS_COUNTERS',
      xp: interpolateCounter(0, ctx.xpGained, frac),
      coins: interpolateCounter(0, ctx.coinsGained, frac),
    });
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
      dispatch({ type: 'FINISH_CELEBRATE' });
      return;
    }
    const cancelSeq = scheduleVictoryThenStars(context, dispatch, timersRef.current);
    const cancelTicking = startCounterTicking(context, dispatch);
    return () => {
      cancelSeq();
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      cancelTicking();
      const audio = getBoardAudio();
      audio.stop?.('win');
      if (useResultSequenceStore.getState().phase !== 'ready') {
        audio.stop?.('victoryModal');
        audio.stop?.('star');
      }
    };
  }, [phase, context, dispatch]);
}
