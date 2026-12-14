import { capacitorHapticsPort, type AudioSoundKey } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import {
  SANCTUARY_BUILD_TIMINGS,
  type ActiveBuildPresentation,
  type PendingBuild,
} from '../../sanctuary/index.js';
import { useSettingsStore } from '../../settings/index.js';

export function playBuildSound(key: AudioSoundKey, rate?: number): void {
  if (!useSettingsStore.getState().soundEnabled) return;
  getBoardAudio().play(key, rate ? { rate } : undefined);
}

export function triggerBuildHaptic(style: 'light' | 'success'): void {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  void capacitorHapticsPort.impact(style);
}

export function scrollSanctuaryIntoView(chapterId: string, reduced: boolean): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const el = document.querySelector(`[data-chapter-id="${chapterId}"]`);
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  const targetTop = Math.max(0, rect.top + window.scrollY - window.innerHeight * 0.22);
  const distance = Math.abs(targetTop - window.scrollY);
  const farAway = distance > window.innerHeight * SANCTUARY_BUILD_TIMINGS.longDistanceScreens;
  window.scrollTo({ top: targetTop, behavior: reduced || farAway ? 'instant' : 'smooth' });
  return !reduced && !farAway;
}

export function scheduleStoneLandingAudio(
  stonesCount: number,
  startMs: number,
): ReturnType<typeof setTimeout>[] {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const count = Math.min(4, Math.max(1, stonesCount));
  for (let i = 0; i < count; i += 1) {
    const delay = startMs + 340 + i * 75;
    const rate = Math.pow(2, (i * 2) / 12);
    timers.push(
      setTimeout(() => {
        playBuildSound('stoneLand', rate);
        triggerBuildHaptic('light');
      }, delay),
    );
  }
  return timers;
}

export function createBuildPresBase(
  build: PendingBuild,
  colorKey: string,
  sanctuary: ActiveBuildPresentation['sanctuary'],
  isShortVersion: boolean,
): ActiveBuildPresentation {
  return {
    build,
    stage: 'scroll',
    displayedTier: build.fromTier,
    isRising: false,
    showBursts: false,
    isShortVersion,
    sanctuary,
    colorKey,
  };
}
