type StateListener = (isPlaying: boolean) => void;

interface RegisteredDecor {
  readonly id: string;
  readonly element: HTMLElement;
  readonly onStateChange: StateListener;
  ratio: number;
}

let observer: IntersectionObserver | null = null;
const registered = new Map<string, RegisteredDecor>();
let activeId: string | null = null;
let isDocVisible = true;

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function findBestCandidate(): string | null {
  let bestId: string | null = null;
  let maxRatio = 0.1;

  for (const entry of registered.values()) {
    if (entry.ratio > maxRatio) {
      maxRatio = entry.ratio;
      bestId = entry.id;
    }
  }
  return bestId;
}

function recomputeActive(): void {
  if (isReducedMotionPreferred() || !isDocVisible) {
    if (activeId !== null) {
      registered.get(activeId)?.onStateChange(false);
      activeId = null;
    }
    return;
  }

  const bestId = findBestCandidate();
  if (bestId === activeId) return;

  if (activeId !== null) {
    registered.get(activeId)?.onStateChange(false);
  }

  activeId = bestId;
  if (bestId !== null) {
    registered.get(bestId)?.onStateChange(true);
  }
}

function handleVisibilityChange(): void {
  if (typeof document === 'undefined') return;
  isDocVisible = !document.hidden;
  recomputeActive();
}

function ensureGlobalListeners(): void {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }
  if (typeof window !== 'undefined' && 'IntersectionObserver' in window && !observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const id = target.dataset.decorId;
          if (!id) continue;
          const item = registered.get(id);
          if (item) {
            item.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          }
        }
        recomputeActive();
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
  }
}

export function registerDecor(
  id: string,
  element: HTMLElement,
  onStateChange: StateListener,
): () => void {
  ensureGlobalListeners();
  element.dataset.decorId = id;

  const item: RegisteredDecor = { id, element, onStateChange, ratio: 0 };
  registered.set(id, item);
  observer?.observe(element);

  return () => {
    observer?.unobserve(element);
    registered.delete(id);
    if (activeId === id) {
      activeId = null;
      recomputeActive();
    }
  };
}

export function resetDecorCoordinatorForTests(): void {
  registered.clear();
  activeId = null;
  isDocVisible = true;
  observer?.disconnect();
  observer = null;
}
