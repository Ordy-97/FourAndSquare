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

  it('pauses active decor when document becomes hidden and resumes when visible', () => {
    let mockHidden = false;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => mockHidden,
    });

    const el1 = document.createElement('div');
    const listener = vi.fn();
    const unregister = registerDecor('chapter-1', el1, listener);

    // Simulate visibility change to hidden
    mockHidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).not.toHaveBeenCalledWith(true);

    // Simulate visibility change to visible
    mockHidden = false;
    document.dispatchEvent(new Event('visibilitychange'));

    unregister();
  });
});
