// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { registerDecor, resetDecorCoordinatorForTests } from './decorCoordinator.js';

describe('decorCoordinator', () => {
  beforeEach(() => {
    resetDecorCoordinatorForTests();
  });

  it('allows registering and unregistering a decor element', () => {
    const el = document.createElement('div');
    const listener = vi.fn();

    const unregister = registerDecor('chapter-1', el, listener);
    expect(el.dataset.decorId).toBe('chapter-1');

    unregister();
    expect(listener).not.toHaveBeenCalled();
  });

  it('plays decor immediately on registration if element is visible in viewport', () => {
    const el = document.createElement('div');
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      top: 50,
      bottom: 150,
      left: 20,
      right: 120,
      width: 100,
      height: 100,
      x: 20,
      y: 50,
      toJSON: () => ({}),
    });

    const listener = vi.fn();
    const unregister = registerDecor('chapter-1-bis', el, listener);

    expect(listener).toHaveBeenCalledWith(true);
    unregister();
    expect(listener).toHaveBeenCalledWith(false);
  });

  it('allows multiple visible decors to play simultaneously when both in viewport', () => {
    const el1 = document.createElement('div');
    vi.spyOn(el1, 'getBoundingClientRect').mockReturnValue({
      top: 50,
      bottom: 150,
      left: 10,
      right: 100,
      width: 90,
      height: 100,
      x: 10,
      y: 50,
      toJSON: () => ({}),
    });

    const el2 = document.createElement('div');
    vi.spyOn(el2, 'getBoundingClientRect').mockReturnValue({
      top: 250,
      bottom: 350,
      left: 200,
      right: 300,
      width: 100,
      height: 100,
      x: 200,
      y: 250,
      toJSON: () => ({}),
    });

    const listener1 = vi.fn();
    const listener2 = vi.fn();

    const unregister1 = registerDecor('chapter-1', el1, listener1);
    const unregister2 = registerDecor('chapter-1-bis', el2, listener2);

    expect(listener1).toHaveBeenCalledWith(true);
    expect(listener2).toHaveBeenCalledWith(true);

    unregister1();
    unregister2();
  });

  it('pauses active decor when document becomes hidden and resumes when visible', () => {
    let mockHidden = false;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => mockHidden,
    });

    const el = document.createElement('div');
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      top: 50,
      bottom: 150,
      left: 10,
      right: 100,
      width: 90,
      height: 100,
      x: 10,
      y: 50,
      toJSON: () => ({}),
    });

    const listener = vi.fn();
    const unregister = registerDecor('chapter-1', el, listener);
    expect(listener).toHaveBeenCalledWith(true);

    // Document becomes hidden
    mockHidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenCalledWith(false);

    // Document becomes visible
    mockHidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenLastCalledWith(true);

    unregister();
  });
});
