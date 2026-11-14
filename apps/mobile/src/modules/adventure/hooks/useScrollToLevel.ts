import { useCallback, useEffect } from 'react';

export function resolveLevelElement(levelId: string): Element | null {
  const selector = levelId.startsWith('level-')
    ? `[data-level-id="${levelId}"]`
    : `[data-level-id="${levelId}"], [data-level-id="level-${levelId}"], [data-testid="level-node-${levelId}"]`;
  return document.querySelector(selector);
}

export function scrollToLevelElement(levelId: string): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const el = resolveLevelElement(levelId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

export function useScrollToLevel(levelId: string | null) {
  const scrollToLevel = useCallback(
    (targetId?: string | null) => {
      const id = targetId ?? levelId;
      if (!id) return;
      scrollToLevelElement(id);
    },
    [levelId],
  );

  useEffect(() => {
    if (!levelId) return;
    scrollToLevel(levelId);
  }, [levelId, scrollToLevel]);

  return { scrollToLevel };
}
