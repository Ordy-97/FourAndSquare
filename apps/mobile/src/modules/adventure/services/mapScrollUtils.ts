import { isReducedMotionPreferred } from '../../board/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { AdventureLevel, Chapter } from '../model/types.js';

export const MAP_SCROLL_STORAGE_KEY = 'fas_map_scroll_y';

export function clearMapStoredScroll(): void {
  try {
    localStorage.removeItem(MAP_SCROLL_STORAGE_KEY);
  } catch {
    // ignore storage error
  }
}

export function isElementInViewport(element: Element | null, marginPx = 90): boolean {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  return rect.top >= marginPx && rect.bottom <= vh - marginPx;
}

export function scrollToTarget(element: Element | null, smooth = true): void {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const target = Math.max(0, rect.top + rect.height / 2 + window.scrollY - window.innerHeight / 2);
  const behavior: ScrollBehavior = smooth && !isReducedMotionPreferred() ? 'smooth' : 'instant';
  window.scrollTo({ top: target, behavior });
  try {
    localStorage.setItem(MAP_SCROLL_STORAGE_KEY, String(Math.round(target)));
  } catch {
    // ignore storage error
  }
}

export function scrollTargetIntoViewIfNeeded(
  element: Element | null,
  smooth = true,
  marginPx = 90,
): boolean {
  if (!element) return false;
  if (isElementInViewport(element, marginPx)) {
    try {
      localStorage.setItem(MAP_SCROLL_STORAGE_KEY, String(Math.round(window.scrollY)));
    } catch {
      // ignore storage error
    }
    return false;
  }
  scrollToTarget(element, smooth);
  return true;
}

/**
 * The map remounts at scrollY = 0 after a match. Jump (instantly) next to the level the player
 * just finished so the following smooth scroll only covers the short hop to the next level.
 */
export function anchorToPreviousLevel(fromLevel: number | undefined): boolean {
  if (!fromLevel) return false;
  const node = document.querySelector(`[data-testid="level-node-${fromLevel}"]`);
  if (!node || isElementInViewport(node)) return false;
  scrollToTarget(node, false);
  return true;
}

export function highlightPortal(portal: Element | null): void {
  if (!portal || isReducedMotionPreferred()) return;
  portal.animate(
    [
      { transform: 'scale(1)', filter: 'drop-shadow(0 0 0px rgba(245, 158, 11, 0))' },
      { transform: 'scale(1.06)', filter: 'drop-shadow(0 0 16px rgba(245, 158, 11, 0.8))' },
      { transform: 'scale(1)', filter: 'drop-shadow(0 0 0px rgba(245, 158, 11, 0))' },
    ],
    { duration: 800, easing: 'ease-in-out' },
  );
}

export function scrollAndHighlightPortal(targetChapterNumber?: number): void {
  const sel = targetChapterNumber
    ? `[data-testid="chapter-section-${targetChapterNumber}"] [data-testid="chapter-portal-locked"]`
    : '[data-testid="chapter-portal-locked"]';
  const portal = document.querySelector(sel);
  scrollToTarget(portal, true);
  highlightPortal(portal);
}

export function findLockedChapter(
  chapters: readonly Chapter[],
  toLevel: number,
  isUnlocked: (ch: Chapter) => boolean,
): Chapter | null {
  const chapter = chapters.find((c) => c.levels.some((l) => l.number === toLevel));
  return chapter && !isUnlocked(chapter) ? chapter : null;
}

export function resolvePawnDest(
  targetChapterNumber: number | undefined,
  isLocked: boolean,
  toLevel: number,
): Element | null {
  if (isLocked) {
    const sel = targetChapterNumber
      ? `[data-testid="chapter-section-${targetChapterNumber}"] [data-testid="chapter-portal-locked"]`
      : '[data-testid="chapter-portal-locked"]';
    return document.querySelector(sel);
  }
  return document.querySelector(`[data-testid="level-node-${toLevel}"]`);
}

export function scheduleObjectiveOpen(
  level: AdventureLevel | undefined,
  delayMs: number,
  openObjective: (lvl: AdventureLevel) => void,
  onOpened: () => void,
): ReturnType<typeof setTimeout> {
  const delay = isReducedMotionPreferred() ? 0 : delayMs;
  return setTimeout(() => {
    if (level) openObjective(level);
    onOpened();
  }, delay);
}

export interface ObjectivePhaseParams {
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly isChapterUnlocked: (chapter: Chapter) => boolean;
  readonly openObjective: (level: AdventureLevel) => void;
}

export function executeObjectivePhase(
  params: ObjectivePhaseParams,
  toLevel: number,
  onOpened: () => void,
  delayMs: number = SEQUENCE_DURATIONS.objectiveDelayMs,
): ReturnType<typeof setTimeout> | null {
  const lockedChapter = findLockedChapter(params.chapters, toLevel, params.isChapterUnlocked);
  if (lockedChapter) {
    scrollAndHighlightPortal(lockedChapter.number);
    onOpened();
    return null;
  }
  const targetLevel = params.allLevels.find((l) => l.number === toLevel);
  if (!targetLevel) {
    onOpened();
    return null;
  }
  const levelNode = document.querySelector(
    `[data-testid="level-node-${toLevel}"], [data-level-id="level-${toLevel}"]`,
  );
  scrollToTarget(levelNode, true);
  return scheduleObjectiveOpen(targetLevel, delayMs, params.openObjective, onOpened);
}
