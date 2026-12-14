// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runStoneEscortAnimation } from './stoneEscortAnimation.js';

function setupDom() {
  document.body.innerHTML = '';
  const src = document.createElement('div');
  src.dataset.testid = 'level-node-1';
  src.getBoundingClientRect = () =>
    ({
      left: 140,
      top: 200,
      width: 56,
      height: 56,
      right: 196,
      bottom: 256,
      x: 140,
      y: 200,
      toJSON: () => ({}),
    }) as DOMRect;
  const sanc = document.createElement('div');
  sanc.dataset.chapterId = 'chapter-1';
  sanc.getBoundingClientRect = () =>
    ({
      left: 60,
      top: 1050,
      width: 240,
      height: 280,
      right: 300,
      bottom: 1330,
      x: 60,
      y: 1050,
      toJSON: () => ({}),
    }) as DOMRect;
  document.body.append(src, sanc);

  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 360 });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: 1600,
  });
  Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 0 });
  window.scrollTo = vi.fn((xOrOpts: number | ScrollToOptions, y?: number) => {
    const nextY = typeof xOrOpts === 'number' ? (y ?? 0) : (xOrOpts.top ?? 0);
    Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: nextY });
  }) as unknown as typeof window.scrollTo;
}

describe('runStoneEscortAnimation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setupDom();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('emerges stones synchronously, scrolls viewport smoothly to sanctuary, lands stones, and completes', () => {
    const stones = [document.createElement('span'), document.createElement('span')];
    const onLaunch = vi.fn();
    const onStoneLand = vi.fn();
    const onComplete = vi.fn();
    const stop = runStoneEscortAnimation({
      chapterId: 'chapter-1',
      fromLevelNumber: 1,
      stoneElements: stones,
      onLaunch,
      onStoneLand,
      onComplete,
    });

    expect(stones[0]?.style.transform).toContain('translate3d');
    expect(Number(stones[0]?.style.opacity)).toBeGreaterThan(0);

    vi.advanceTimersByTime(340);
    expect(onLaunch).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(750);
    expect(window.scrollY).toBeGreaterThan(200);
    expect(stones[0]?.style.opacity).toBe('1');

    vi.advanceTimersByTime(1400);
    expect(onStoneLand).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(stones[0]?.style.opacity).toBe('0');
    stop();
  });

  it('also scrolls smoothly with stones visible in short build mode', () => {
    const stones = [document.createElement('span')];
    const onComplete = vi.fn();
    const stop = runStoneEscortAnimation({
      chapterId: 'chapter-1',
      fromLevelNumber: 1,
      isShortVersion: true,
      stoneElements: stones,
      onComplete,
    });
    vi.advanceTimersByTime(550);
    expect(window.scrollY).toBeGreaterThan(100);
    expect(stones[0]?.style.opacity).toBe('1');
    vi.advanceTimersByTime(900);
    expect(onComplete).toHaveBeenCalledTimes(1);
    stop();
  });

  it('stops cleanly when cancelled early', () => {
    const stones = [document.createElement('span')];
    const onComplete = vi.fn();
    const stop = runStoneEscortAnimation({
      chapterId: 'chapter-1',
      fromLevelNumber: 1,
      stoneElements: stones,
      onComplete,
    });
    vi.advanceTimersByTime(100);
    stop();
    vi.advanceTimersByTime(2500);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
