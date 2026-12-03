import { Howler } from 'howler';
import type { GameState, Point } from '@fourandsquare/game-core';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../audio/index.js';
import { AUDIO_MANIFEST } from '../audio/manifest.js';
import type { BoardLayout } from '../geometry/index.js';
import { clearTriggeredAnimations, findAimlessMove, getTriggeredAnimations } from './debugLogs.js';

export interface DebugStateSource {
  readonly getBoardState: () => GameState | null;
  readonly getLayout: () => BoardLayout | null;
  readonly getCanvasElement: () => HTMLCanvasElement | null;
  readonly getLastAiMove?: () => Point | null;
}

let activeSource: DebugStateSource = {
  getBoardState: () => null,
  getLayout: () => null,
  getCanvasElement: () =>
    typeof document !== 'undefined' ? document.querySelector('canvas') : null,
  getLastAiMove: () => null,
};

let activeGameOverHandler: ((isVictory: boolean, reason?: string) => void) | null = null;
let activeEntranceController: { restart(): void; isAnimating(): boolean } | null = null;

export function registerEntranceController(
  ctrl: { restart(): void; isAnimating(): boolean } | null,
): void {
  activeEntranceController = ctrl;
}

export function registerDebugGameOverHandler(
  handler: ((isVictory: boolean, reason?: string) => void) | null,
): void {
  activeGameOverHandler = handler;
}

export function setDebugSource(source: DebugStateSource): void {
  activeSource = source;
}

function resolvePointToClient(col: number, row: number): { x: number; y: number } | null {
  const layout = activeSource.getLayout();
  const canvas =
    activeSource.getCanvasElement() ??
    (typeof document !== 'undefined' ? document.querySelector('canvas') : null);
  if (!layout || !canvas) return null;
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.round(rect.left + layout.originX + col * layout.cellSize),
    y: Math.round(rect.top + layout.originY + row * layout.cellSize),
  };
}

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  const w = window as unknown as Record<string, unknown>;
  w.__FAS_DEBUG__ = {
    get audioContextState(): string {
      return typeof Howler !== 'undefined' && Howler.ctx ? Howler.ctx.state : 'uninitialized';
    },
    get audioCurrentTime(): number {
      return typeof Howler !== 'undefined' && Howler.ctx ? Howler.ctx.currentTime : 0;
    },
    get soundStates(): Record<string, string> {
      return getBoardAudio().getSoundStates?.() ?? {};
    },
    get playedSounds(): readonly unknown[] {
      return getBoardAudio().getPlayedSounds?.() ?? [];
    },
    get vibrations(): readonly unknown[] {
      return capacitorHapticsPort.getVibrations?.() ?? [];
    },
    get triggeredAnimations(): readonly unknown[] {
      return getTriggeredAnimations();
    },
    get boardState(): GameState | null {
      return activeSource.getBoardState();
    },
    get layout(): BoardLayout | null {
      return activeSource.getLayout();
    },
    get lastAiMove(): Point | null {
      return activeSource.getLastAiMove?.() ?? null;
    },
    get soundUrls(): Record<string, string> {
      return AUDIO_MANIFEST;
    },
    unlockAudio(): void {
      getBoardAudio().unlock?.();
    },
    clearLogs(): void {
      getBoardAudio().clearPlayedSounds?.();
      capacitorHapticsPort.clearVibrations?.();
      clearTriggeredAnimations();
    },
    findAimlessMove(): Point | null {
      return findAimlessMove(activeSource.getBoardState(), 'player1');
    },
    pointToClient(col: number, row: number): { x: number; y: number } | null {
      return resolvePointToClient(col, row);
    },
    triggerGameOver(isVictory: boolean, reason?: string): void {
      activeGameOverHandler?.(isVictory, reason);
    },
    restartEntrance(): void {
      activeEntranceController?.restart();
    },
    get isEntranceAnimating(): boolean {
      return activeEntranceController?.isAnimating() ?? false;
    },
    openLevel(levelNumber: number): void {
      const completed: Record<string, { stars: number; firstWinBonusAwarded: boolean }> = {};
      for (let i = 1; i < levelNumber; i += 1) {
        completed[String(i)] = { stars: 3, firstWinBonusAwarded: true };
      }
      const eco = {
        version: 1,
        data: {
          xp: 1000,
          coins: 2000,
          lives: 5,
          lastLifeLostTimestamp: null,
          completedLevels: completed,
          winStreak: 3,
          arenaUnlockSeen: true,
        },
      };
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('fourandsquare_economy_v1', JSON.stringify(eco));
        localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', JSON.stringify(eco));
        window.location.hash = `#/adventure/play/${levelNumber}`;
      }
    },
  };
}
