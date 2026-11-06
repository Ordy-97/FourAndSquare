type StateListener = (isPlaying: boolean) => void;

interface RegisteredDecor {
  readonly id: string;
  readonly element: HTMLElement;
  readonly onStateChange: StateListener;
  isVisible: boolean;
  isPlaying: boolean;
}

let observer: IntersectionObserver | null = null;
const registered = new Map<string, RegisteredDecor>();
let isDocVisible = true;

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function checkElementVisible(element: HTMLElement): boolean {
  if (typeof window === 'undefined') return false;
  const rect = element.getBoundingClientRect();
  const vHeight = window.innerHeight || document.documentElement.clientHeight;
  const vWidth = window.innerWidth || document.documentElement.clientWidth;
  return rect.bottom > 0 && rect.right > 0 && rect.top < vHeight && rect.left < vWidth;
}

function syncItemState(item: RegisteredDecor): void {
  const shouldPlay = item.isVisible && isDocVisible && !isReducedMotionPreferred();
  if (shouldPlay !== item.isPlaying) {
    item.isPlaying = shouldPlay;
    item.onStateChange(shouldPlay);
  }
}

function handleVisibilityChange(): void {
  if (typeof document === 'undefined') return;
  isDocVisible = !document.hidden;
  for (const item of registered.values()) {
    syncItemState(item);
  }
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
            item.isVisible = entry.isIntersecting && entry.intersectionRatio > 0;
            syncItemState(item);
          }
        }
      },
      { threshold: [0, 0.05, 0.25, 0.5] },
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

  const isVisible = checkElementVisible(element);
  const item: RegisteredDecor = {
    id,
    element,
    onStateChange,
    isVisible,
    isPlaying: false,
  };
  registered.set(id, item);
  syncItemState(item);

  observer?.observe(element);

  return () => {
    observer?.unobserve(element);
    registered.delete(id);
    if (item.isPlaying) {
      item.isPlaying = false;
      item.onStateChange(false);
    }
  };
}

export function resetDecorCoordinatorForTests(): void {
  registered.clear();
  isDocVisible = true;
  observer?.disconnect();
  observer = null;
}
