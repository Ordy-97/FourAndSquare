// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { launchFlyingTokens } from './flyingTokens.js';

describe('launchFlyingTokens', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('completes immediately when targets are missing', () => {
    const onLanded = vi.fn();
    const onComplete = vi.fn();

    const cancel = launchFlyingTokens({ onLanded, onComplete });
    expect(onLanded).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    cancel();
  });

  it('spawns token elements and resolves flight to targets', async () => {
    vi.useFakeTimers();

    const src = document.createElement('div');
    src.setAttribute('data-testid', 'level-node-1');
    vi.spyOn(src, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 200,
      width: 50,
      height: 50,
      right: 150,
      bottom: 250,
      x: 100,
      y: 200,
      toJSON: () => {},
    });
    document.body.appendChild(src);

    const starTarget = document.createElement('div');
    starTarget.setAttribute('data-testid', 'economy-stars-indicator');
    vi.spyOn(starTarget, 'getBoundingClientRect').mockReturnValue({
      left: 200,
      top: 20,
      width: 60,
      height: 30,
      right: 260,
      bottom: 50,
      x: 200,
      y: 20,
      toJSON: () => {},
    });
    document.body.appendChild(starTarget);

    const coinTarget = document.createElement('div');
    coinTarget.setAttribute('data-testid', 'economy-coins-indicator');
    vi.spyOn(coinTarget, 'getBoundingClientRect').mockReturnValue({
      left: 300,
      top: 20,
      width: 60,
      height: 30,
      right: 360,
      bottom: 50,
      x: 300,
      y: 20,
      toJSON: () => {},
    });
    document.body.appendChild(coinTarget);

    const onLanded = vi.fn();
    const onComplete = vi.fn();

    launchFlyingTokens({ sourceElement: src, onLanded, onComplete });

    // Fast-forward animation timers (including simultaneous reveal hold)
    await vi.advanceTimersByTimeAsync(1400);

    expect(onLanded).toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalled();

    vi.useRealTimers();
  });
});
