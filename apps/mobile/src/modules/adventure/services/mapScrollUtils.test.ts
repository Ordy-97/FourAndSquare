// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdventureLevel, Chapter } from '../model/types.js';
import {
  anchorToPreviousLevel,
  findLockedChapter,
  isElementInViewport,
  MAP_SCROLL_STORAGE_KEY,
  scheduleObjectiveOpen,
  scrollTargetIntoViewIfNeeded,
} from './mapScrollUtils.js';

describe('mapScrollUtils', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('detects if an element is comfortably inside the viewport', () => {
    expect(isElementInViewport(null)).toBe(false);

    const mockInside = {
      getBoundingClientRect: () => ({ top: 150, bottom: 400 }),
    } as unknown as Element;
    expect(isElementInViewport(mockInside, 90)).toBe(true);

    const mockOutsideTop = {
      getBoundingClientRect: () => ({ top: 30, bottom: 80 }),
    } as unknown as Element;
    expect(isElementInViewport(mockOutsideTop, 90)).toBe(false);
  });

  it('scrollTargetIntoViewIfNeeded skips scroll and stores current position if in view', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const mockEl = {
      getBoundingClientRect: () => ({ top: 200, bottom: 350, height: 150 }),
    } as unknown as Element;

    const scrolled = scrollTargetIntoViewIfNeeded(mockEl, true, 90);
    expect(scrolled).toBe(false);
    expect(scrollToSpy).not.toHaveBeenCalled();
    expect(localStorage.getItem(MAP_SCROLL_STORAGE_KEY)).toBe(String(Math.round(window.scrollY)));
  });

  it('scrollTargetIntoViewIfNeeded triggers scroll if element is outside margins', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const mockEl = {
      getBoundingClientRect: () => ({ top: 20, bottom: 70, height: 50 }),
    } as unknown as Element;

    const scrolled = scrollTargetIntoViewIfNeeded(mockEl, true, 90);
    expect(scrolled).toBe(true);
    expect(scrollToSpy).toHaveBeenCalled();
  });

  it('scheduleObjectiveOpen opens objective after delay', () => {
    vi.useFakeTimers();
    const openMock = vi.fn();
    const openedMock = vi.fn();
    const dummyLevel = { id: 'lvl-2', number: 2 } as unknown as AdventureLevel;

    scheduleObjectiveOpen(dummyLevel, 2, openMock, openedMock);
    expect(openMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(800);
    expect(openMock).toHaveBeenCalledWith(dummyLevel);
    expect(openedMock).toHaveBeenCalled();
  });

  it('findLockedChapter identifies locked chapters correctly', () => {
    const chapUnlocked = {
      id: 'c1',
      number: 1,
      levels: [{ number: 1 }, { number: 2 }],
    } as unknown as Chapter;
    const chapLocked = {
      id: 'c2',
      number: 2,
      levels: [{ number: 3 }, { number: 4 }],
    } as unknown as Chapter;
    const chapters = [chapUnlocked, chapLocked];

    const isUnlocked = (c: Chapter) => c.number === 1;

    expect(findLockedChapter(chapters, 2, isUnlocked)).toBeNull();
    expect(findLockedChapter(chapters, 3, isUnlocked)).toBe(chapLocked);
    expect(findLockedChapter(chapters, 99, isUnlocked)).toBeNull();
  });

  it('anchorToPreviousLevel jumps instantly next to the finished level when off-screen', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    document.body.innerHTML = '<div data-testid="level-node-40"></div>';
    const node = document.querySelector('[data-testid="level-node-40"]');
    vi.spyOn(node as Element, 'getBoundingClientRect').mockReturnValue({
      top: 4000,
      bottom: 4050,
      height: 50,
    } as DOMRect);

    expect(anchorToPreviousLevel(40)).toBe(true);
    expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'instant' }));
    expect(anchorToPreviousLevel(undefined)).toBe(false);
    expect(anchorToPreviousLevel(41)).toBe(false);
    document.body.innerHTML = '';
  });
});
