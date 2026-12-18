// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { resolveLevelElement, scrollToLevelElement, useScrollToLevel } from './useScrollToLevel.js';

describe('useScrollToLevel and scrollToLevelElement', () => {
  let scrollIntoViewMock: ReturnType<typeof vi.fn>;
  let btn: HTMLButtonElement;

  beforeEach(() => {
    vi.useFakeTimers();
    scrollIntoViewMock = vi.fn();
    btn = document.createElement('button');
    btn.setAttribute('data-level-id', 'level-2');
    btn.scrollIntoView = scrollIntoViewMock;
    document.body.appendChild(btn);

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return setTimeout(() => cb(performance.now()), 16) as unknown as number;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('resolveLevelElement: resolves element by data-level-id', () => {
    expect(resolveLevelElement('level-2')).toBe(btn);
    expect(resolveLevelElement('2')).toBe(btn);
    expect(resolveLevelElement('level-999')).toBeNull();
  });

  it('scrollToLevelElement: triggers double rAF and calls scrollIntoView', () => {
    scrollToLevelElement('level-2');
    vi.advanceTimersByTime(32);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
  });

  it('useScrollToLevel: triggers scroll automatically when levelId is passed', () => {
    renderHook(() => useScrollToLevel('level-2'));
    vi.advanceTimersByTime(32);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
  });

  it('useScrollToLevel: does not scroll when levelId is null, but permits manual invocation', () => {
    const { result } = renderHook(() => useScrollToLevel(null));
    expect(scrollIntoViewMock).not.toHaveBeenCalled();

    result.current.scrollToLevel('level-2');
    vi.advanceTimersByTime(32);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
  });
});
